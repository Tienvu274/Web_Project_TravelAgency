// T18: summary, simulated payment and saved booking.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { createSeedData } from '../src/services/seed.js'
import { useAuthStore } from '../src/stores/auth.js'
import { useBookingStore } from '../src/stores/bookings.js'
import { usePackageStore } from '../src/stores/packages.js'
import { buildBooking, cardLast4, nextReference } from '../src/utils/bookingRecords.js'
import { validateCard } from '../src/utils/validators.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

beforeEach(async () => {
  globalThis.localStorage = memoryStorage()
  globalThis.sessionStorage = memoryStorage()
  for (const [key, records] of Object.entries(await createSeedData())) {
    localStorage.setItem(`ta_${key}`, JSON.stringify(records))
  }
  setActivePinia(createPinia())
})

const card = { holder: 'Alice Martin', number: '4242 4242 4242 4242', expiry: '08/28', cvc: '123' }
const winter10 = { code: 'WINTER10', type: 'percent', value: 10, minTotal: 500, active: true }

test('references follow the highest existing sequence', () => {
  const now = new Date('2026-11-30T10:00:00')
  assert.equal(nextReference([], now), 'TA-2026-0001')
  assert.equal(
    nextReference(
      [{ reference: 'TA-2025-0041' }, { reference: 'TA-2026-0007' }, { reference: 'bad' }, null],
      now,
    ),
    'TA-2026-0042',
  )
})

test('only the last 4 digits of the card are kept', () => {
  assert.equal(cardLast4('4242 4242 4242 1234'), '1234')
  const pkg = usePackageStore().getById('pkg_001')
  const draft = {
    date: pkg.departures.at(-1).date,
    adults: 2,
    children: 1,
    names: ['  Alice   Martin ', 'Bob Martin', 'Leo Martin'],
    optionIds: ['opt_insurance', 'not_an_option'],
  }
  const booking = buildBooking({ pkg, draft, promo: winter10, card, userId: 'usr_002' })
  const json = JSON.stringify(booking)
  assert.ok(!json.includes('4242 4242'), 'full card number must not be stored')
  assert.ok(!json.includes('Alice Martin","number'), 'card fields must not be stored')
  assert.deepEqual(Object.keys(booking.payment).sort(), ['last4', 'method', 'paidAt'])
  assert.equal(booking.payment.last4, '4242')
  assert.deepEqual(booking.optionIds, ['opt_insurance'])
  assert.deepEqual(booking.travelerNames[0], 'Alice Martin')
  assert.equal(booking.status, 'confirmed')
  // Lisbon: 2 adults + 1 child + insurance, WINTER10 (DATA_MODEL example)
  assert.deepEqual(booking.price, { base: 1863, options: 105, discount: 196.8, total: 1771.2 })
})

test('the store saves the booking with a reference and a frozen price', () => {
  useAuthStore().setSession('usr_002')
  const bookings = useBookingStore()
  const packages = usePackageStore()
  const pkg = packages.getById('pkg_002')
  const draft = {
    date: pkg.departures.at(-1).date,
    adults: 1,
    children: 0,
    names: ['Alice Martin'],
    optionIds: [],
  }
  const created = bookings.create(buildBooking({ pkg, draft, card, userId: 'usr_002' }))
  assert.match(created.reference, /^TA-\d{4}-0008$/)
  assert.match(created.id, /^bkg_/)
  assert.ok(bookings.myBookings.some((b) => b.id === created.id))
  packages.update('pkg_002', { pricePerAdult: 9999 })
  assert.equal(bookings.getById(created.id).price.total, 1290)
  const stored = JSON.parse(localStorage.getItem('ta_bookings'))
  assert.equal(stored.at(-1).reference, created.reference)
})

test('card validation: format, Luhn and expiry month', () => {
  const today = new Date('2026-11-30T12:00:00')
  assert.deepEqual(validateCard(card, today), {})
  assert.deepEqual(validateCard({ ...card, number: '4242-4242-4242-4242' }, today), {})
  assert.ok(validateCard({ ...card, number: '4242abcd4242424242' }, today).number)
  assert.ok(validateCard({ ...card, number: '4242 4242 4242 4241' }, today).number)
  // valid until the end of the expiry month
  assert.deepEqual(validateCard({ ...card, expiry: '11/26' }, today), {})
  assert.ok(validateCard({ ...card, expiry: '10/26' }, today).expiry)
  assert.ok(validateCard({ ...card, expiry: '13/27' }, today).expiry)
  assert.ok(validateCard({ ...card, cvc: '12' }, today).cvc)
  assert.ok(validateCard({ ...card, holder: 'Al' }, today).holder)
})
