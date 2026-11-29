import { computePrice, validatePromo, refundFor } from '../src/utils/pricing.js'
import { validateTravelers, validateCard, validateNames } from '../src/utils/validators.js'
import assert from 'node:assert'
const pkg = {
  id: 'p',
  pricePerAdult: 690,
  childDiscount: 0.3,
  departures: [{ date: '2026-12-20', seats: 3 }],
  options: [
    { id: 'opt_insurance', price: 35, perPerson: true },
    { id: 't', price: 50, perPerson: false },
  ],
}
const promo = {
  code: 'WINTER10',
  type: 'percent',
  value: 10,
  minTotal: 500,
  validUntil: '2027-01-31',
  active: true,
}
assert.deepStrictEqual(computePrice(pkg, { adults: 2, children: 1 }, ['opt_insurance'], promo), {
  base: 1863,
  options: 105,
  discount: 196.8,
  total: 1771.2,
})
assert.equal(validatePromo('winter10', 600, [promo], new Date('2026-11-27')).ok, true)
assert.equal(validatePromo('winter10', 400, [promo], new Date('2026-11-27')).ok, false)
assert.equal(validatePromo('winter10', 600, [promo], new Date('2027-02-01')).ok, false)
const b = { departureDate: '2026-12-20', price: { total: 1000 } }
assert.equal(refundFor(b, pkg, new Date('2026-11-10')).amount, 1000)
assert.equal(refundFor(b, pkg, new Date('2026-12-01')).amount, 500)
assert.equal(refundFor(b, pkg, new Date('2026-12-15')).amount, 0)
const t = new Date('2026-11-27')
assert.deepStrictEqual(
  validateTravelers({ date: '2026-12-20', adults: 2, children: 1 }, pkg, [], t),
  {},
)
assert.ok(validateTravelers({ date: '2026-12-20', adults: 2, children: 2 }, pkg, [], t).travelers)
assert.ok(validateTravelers({ date: '2026-12-20', adults: 0, children: 1 }, pkg, [], t).adults)
assert.ok(validateTravelers({ date: '2026-11-01', adults: 1, children: 0 }, pkg, [], t).date)
assert.deepStrictEqual(
  validateCard(
    { holder: 'Alice M', number: '4242 4242 4242 4242', expiry: '12/28', cvc: '123' },
    t,
  ),
  {},
)
assert.ok(validateCard({ holder: 'A', number: '1234', expiry: '13/20', cvc: '1' }, t).number)
assert.deepStrictEqual(validateNames(['Alice Martin', 'Léo Dupont']), {})
assert.ok(validateNames(['Alice'])[0])
console.log('all tests OK')
