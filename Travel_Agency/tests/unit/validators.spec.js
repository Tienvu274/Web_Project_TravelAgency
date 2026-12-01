// T28 - unit tests of the form validators (booking, payment, emails).
import { describe, expect, it } from 'vitest'
import {
  MAX_TRAVELERS,
  luhn,
  seatsLeft,
  validateCard,
  validateEmail,
  validateNames,
  validateTravelers,
} from '../../src/utils/validators.js'

const pkg = {
  id: 'p',
  departures: [
    { date: '2026-12-20', seats: 5 },
    { date: '2027-01-10', seats: 20 },
  ],
}
const booked = (
  travelers,
  status = 'confirmed',
  packageId = 'p',
  departureDate = '2026-12-20',
) => ({
  packageId,
  departureDate,
  status,
  travelers,
})
const today = new Date('2026-12-01T12:00:00')

describe('seatsLeft', () => {
  it('subtracts travelers of non-cancelled bookings on the same departure only', () => {
    const bookings = [
      booked({ adults: 2, children: 1 }),
      booked({ adults: 4, children: 0 }, 'cancelled'),
      booked({ adults: 1, children: 0 }, 'confirmed', 'other'),
      booked({ adults: 1, children: 0 }, 'confirmed', 'p', '2027-01-10'),
    ]
    expect(seatsLeft(pkg, '2026-12-20', bookings)).toBe(2)
    expect(seatsLeft(pkg, '2027-01-10', bookings)).toBe(19)
  })

  it('handles missing children and never goes below 0', () => {
    expect(seatsLeft(pkg, '2026-12-20', [booked({ adults: 2 })])).toBe(3)
    expect(seatsLeft(pkg, '2026-12-20', [booked({ adults: 9, children: 0 })])).toBe(0)
  })

  it('returns 0 for a date that is not a departure of the package', () => {
    expect(seatsLeft(pkg, '2026-12-21', [])).toBe(0)
    expect(seatsLeft(null, '2026-12-20', [])).toBe(0)
  })
})

describe('validateTravelers', () => {
  const valid = { date: '2026-12-20', adults: 2, children: 1 }

  it('accepts a valid departure and travelers', () => {
    expect(validateTravelers(valid, pkg, [], today)).toEqual({})
  })

  it.each([
    [{ ...valid, date: '' }, 'date', 'Choose a departure date.'],
    [{ ...valid, date: '2026-12-21' }, 'date', 'Choose an available departure date.'],
    [{ ...valid, adults: 0 }, 'adults', 'At least 1 adult is required.'],
    [{ ...valid, adults: 1.5 }, 'adults', 'At least 1 adult is required.'],
    [{ ...valid, children: -1 }, 'children', 'Invalid number of children.'],
    [
      { date: '2027-01-10', adults: 5, children: 5 },
      'travelers',
      `Maximum ${MAX_TRAVELERS} travelers per booking.`,
    ],
  ])('reports %j', (input, field, message) => {
    expect(validateTravelers(input, pkg, [], today)[field]).toBe(message)
  })

  it('refuses a departure that is today or in the past', () => {
    const past = { departures: [{ date: '2026-12-01', seats: 9 }] }
    expect(validateTravelers({ ...valid, date: '2026-12-01' }, past, [], today).date).toBe(
      'The departure date must be in the future.',
    )
  })

  it('refuses more travelers than the seats left, accepts exactly the seats left', () => {
    const bookings = [booked({ adults: 3, children: 0 })]
    expect(validateTravelers(valid, pkg, bookings, today).travelers).toBe(
      'Only 2 seat(s) left on this departure.',
    )
    expect(validateTravelers({ ...valid, children: 0 }, pkg, bookings, today)).toEqual({})
  })
})

describe('validateNames', () => {
  it('accepts first + last names with accents, hyphens and apostrophes', () => {
    expect(validateNames(['Alice Martin', 'Léo Dupont', "Jean-Luc D'Arc"])).toEqual({})
  })

  it('reports each invalid name by its index', () => {
    expect(validateNames(['Alice Martin', 'Alice', 'A B', '', 'R2D2 Robot'])).toEqual({
      1: 'Enter a first and last name.',
      2: 'Enter a first and last name.',
      3: 'Enter a first and last name.',
      4: 'Enter a first and last name.',
    })
  })
})

describe('validateEmail', () => {
  it.each([
    ['alice@example.com', true],
    ['  alice@example.com  ', true],
    ['alice.martin+trips@mail.co.uk', true],
    ['alice@example', false],
    ['alice@example.c', false],
    ['alice example@mail.com', false],
    ['', false],
    [null, false],
  ])('%j -> %s', (email, ok) => {
    expect(validateEmail(email)).toBe(ok)
  })
})

describe('luhn', () => {
  it.each([
    ['4242424242424242', true],
    ['4242 4242 4242 4242', true],
    ['5555555555554444', true],
    ['4242424242424241', false],
    ['0000', false],
    ['', false],
  ])('%j -> %s', (number, ok) => {
    expect(luhn(number)).toBe(ok)
  })
})

describe('validateCard', () => {
  const card = {
    holder: 'Alice Martin',
    number: '4242 4242 4242 4242',
    expiry: '08/28',
    cvc: '123',
  }

  it('accepts a valid card (3 or 4 digit CVC)', () => {
    expect(validateCard(card, today)).toEqual({})
    expect(validateCard({ ...card, cvc: '1234' }, today)).toEqual({})
  })

  it.each([
    [{ holder: 'Al' }, 'holder', 'Card holder name is required.'],
    [{ number: '4242 4242 4242 4241' }, 'number', 'Invalid card number.'],
    [{ expiry: '8/28' }, 'expiry', 'Use the MM/YY format.'],
    [{ expiry: '13/28' }, 'expiry', 'Use the MM/YY format.'],
    [{ expiry: '01/20' }, 'expiry', 'This card has expired.'],
    [{ cvc: '12' }, 'cvc', '3 or 4 digits.'],
    [{ cvc: '12a' }, 'cvc', '3 or 4 digits.'],
  ])('reports %j', (patch, field, message) => {
    expect(validateCard({ ...card, ...patch }, today)).toEqual({ [field]: message })
  })
})
