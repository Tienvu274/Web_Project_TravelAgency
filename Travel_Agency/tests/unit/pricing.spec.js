// T28 - unit tests of the pricing rules (docs/DATA_MODEL.md "Business rules").
import { describe, expect, it } from 'vitest'
import {
  computePrice,
  daysBetween,
  formatEuro,
  refundFor,
  round2,
  toDay,
  validatePromo,
} from '../../src/utils/pricing.js'

const lisbon = {
  id: 'pkg_001',
  pricePerAdult: 690,
  childDiscount: 0.3,
  options: [
    { id: 'opt_insurance', label: 'Travel insurance', price: 35, perPerson: true },
    { id: 'opt_transfer', label: 'Airport transfer', price: 50, perPerson: false },
  ],
}
const promo = (overrides = {}) => ({
  code: 'WINTER10',
  type: 'percent',
  value: 10,
  minTotal: 500,
  validUntil: '2027-01-31',
  active: true,
  ...overrides,
})

describe('round2', () => {
  it('rounds to 2 decimals, including floating point edge cases', () => {
    expect(round2(1.005)).toBe(1.01)
    expect(round2(2.675)).toBe(2.68)
    expect(round2(0.1 + 0.2)).toBe(0.3)
    expect(round2('12.345')).toBe(12.35)
  })
})

describe('computePrice', () => {
  it('matches the DATA_MODEL example (2 adults, 1 child, insurance, WINTER10)', () => {
    expect(computePrice(lisbon, { adults: 2, children: 1 }, ['opt_insurance'], promo())).toEqual({
      base: 1863,
      options: 105,
      discount: 196.8,
      total: 1771.2,
    })
  })

  it('children pay the adult price minus the child discount', () => {
    expect(computePrice(lisbon, { adults: 1, children: 2 }).base).toBe(690 + 2 * 483)
    expect(computePrice({ ...lisbon, childDiscount: 0 }, { adults: 1, children: 1 }).base).toBe(
      1380,
    )
  })

  it('per-person options are multiplied by the travelers, flat options are not', () => {
    const both = ['opt_insurance', 'opt_transfer']
    expect(computePrice(lisbon, { adults: 2, children: 2 }, both).options).toBe(4 * 35 + 50)
    expect(computePrice(lisbon, { adults: 1, children: 0 }, ['opt_transfer']).options).toBe(50)
  })

  it('ignores option ids that do not belong to the package', () => {
    expect(computePrice(lisbon, { adults: 1, children: 0 }, ['opt_spa']).options).toBe(0)
  })

  it('applies a fixed promo on base + options', () => {
    const fixed = promo({ type: 'fixed', value: 50 })
    expect(computePrice(lisbon, { adults: 1, children: 0 }, ['opt_transfer'], fixed)).toEqual({
      base: 690,
      options: 50,
      discount: 50,
      total: 690,
    })
  })

  it('never returns a negative total (discount capped at the subtotal)', () => {
    const huge = promo({ type: 'fixed', value: 5000 })
    expect(computePrice(lisbon, { adults: 1, children: 0 }, [], huge)).toEqual({
      base: 690,
      options: 0,
      discount: 690,
      total: 0,
    })
  })

  it('rounds every amount to 2 decimals', () => {
    const pkg = { pricePerAdult: 333.33, childDiscount: 0.3, options: [] }
    const price = computePrice(pkg, { adults: 1, children: 1 }, [], promo({ value: 15 }))
    expect(price.base).toBe(566.66)
    expect(price.discount).toBe(85)
    expect(price.total).toBe(481.66)
  })

  it('accepts numbers typed as strings and returns zeros without a package', () => {
    expect(computePrice(lisbon, { adults: '2', children: '0' }).base).toBe(1380)
    expect(computePrice(null, { adults: 2, children: 0 })).toEqual({
      base: 0,
      options: 0,
      discount: 0,
      total: 0,
    })
  })
})

describe('validatePromo', () => {
  const today = new Date('2026-12-01T12:00:00')

  it('accepts a valid code, whatever the case and spaces', () => {
    const result = validatePromo('  winter10 ', 600, [promo()], today)
    expect(result.ok).toBe(true)
    expect(result.promo.code).toBe('WINTER10')
    expect(result.error).toBeNull()
  })

  it.each([
    ['', [promo()], 'Please enter a promo code.'],
    ['NOPE', [promo()], 'Unknown promo code.'],
    ['WINTER10', [promo({ active: false })], 'Unknown promo code.'],
    ['WINTER10', [promo({ validUntil: '2026-11-30' })], 'This promo code has expired.'],
  ])('refuses %j', (code, promos, error) => {
    expect(validatePromo(code, 600, promos, today)).toEqual({ ok: false, promo: null, error })
  })

  it('is still valid on its last day', () => {
    expect(validatePromo('WINTER10', 600, [promo({ validUntil: '2026-12-01' })], today).ok).toBe(
      true,
    )
  })

  it('checks the minimum amount before discount', () => {
    expect(validatePromo('WINTER10', 499.99, [promo()], today).error).toBe(
      'Minimum amount for this code: 500 €.',
    )
    expect(validatePromo('WINTER10', 500, [promo()], today).ok).toBe(true)
  })
})

describe('refundFor', () => {
  const booking = { departureDate: '2026-12-31', price: { total: 1771.2 } }

  it.each([
    ['2026-11-30', 31, 1, 1771.2],
    ['2026-12-01', 30, 0.5, 885.6],
    ['2026-12-24', 7, 0.5, 885.6],
    ['2026-12-25', 6, 0, 0],
    ['2026-12-31', 0, 0, 0],
  ])('cancelled on %s (%i days before): rate %d', (today, days, rate, amount) => {
    expect(daysBetween(today, booking.departureDate)).toBe(days)
    expect(refundFor(booking, null, today)).toEqual({ rate, amount })
  })

  it('refunds 0 when the booking has no price', () => {
    expect(refundFor({ departureDate: '2027-06-01' }, null, '2026-12-01')).toEqual({
      rate: 1,
      amount: 0,
    })
  })
})

describe('date helpers', () => {
  it('reads YYYY-MM-DD strings as calendar days (no timezone shift)', () => {
    expect(toDay('2026-12-20')).toBe(Date.UTC(2026, 11, 20))
    expect(toDay(new Date(2026, 11, 20, 23, 59))).toBe(Date.UTC(2026, 11, 20))
  })

  it('counts days across months, years and leap years', () => {
    expect(daysBetween('2026-12-31', '2027-01-01')).toBe(1)
    expect(daysBetween('2028-02-28', '2028-03-01')).toBe(2)
    expect(daysBetween('2026-12-10', '2026-12-01')).toBe(-9)
  })
})

describe('formatEuro', () => {
  it('formats amounts in euros', () => {
    expect(formatEuro(1771.2)).toBe('€1,771.20')
    expect(formatEuro(undefined)).toBe('€0.00')
  })
})
