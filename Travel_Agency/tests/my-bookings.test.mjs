// T23: my bookings, completed status and cancellation rules.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { createSeedData } from '../src/services/seed.js'
import { useAuthStore } from '../src/stores/auth.js'
import { useBookingStore } from '../src/stores/bookings.js'
import { bookingGroup, cancellationInfo, refundPolicy } from '../src/utils/bookingRecords.js'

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
  for (const [key, records] of Object.entries(await createSeedData())) {
    localStorage.setItem(`ta_${key}`, JSON.stringify(records))
  }
  setActivePinia(createPinia())
})

const pkg = { id: 'p', durationDays: 5 }
const booking = (departureDate, status = 'confirmed') => ({
  id: 'b',
  packageId: 'p',
  departureDate,
  status,
  price: { total: 1000 },
})
const now = new Date(2026, 10, 30, 12) // 30 Nov 2026, local time

test('refund depends on the days left before departure', () => {
  assert.deepEqual(cancellationInfo(booking('2027-01-05'), pkg, now), {
    allowed: true,
    reason: '',
    days: 36,
    rate: 1,
    amount: 1000,
  })
  // 31 days: still a full refund; 30 days: 50 %; 7 days: 50 %; 6 days: nothing
  assert.equal(cancellationInfo(booking('2026-12-31'), pkg, now).rate, 1)
  assert.equal(cancellationInfo(booking('2026-12-30'), pkg, now).rate, 0.5)
  assert.equal(cancellationInfo(booking('2026-12-07'), pkg, now).amount, 500)
  const late = cancellationInfo(booking('2026-12-06', 'pending'), pkg, now)
  assert.equal(late.allowed, true)
  assert.equal(late.amount, 0)
  assert.equal(refundPolicy(0.5), '7 to 30 days before departure: 50 % refund')
})

test('started, completed and cancelled trips cannot be cancelled', () => {
  assert.equal(cancellationInfo(booking('2026-11-30'), pkg, now).allowed, false)
  assert.equal(
    cancellationInfo(booking('2026-11-28'), pkg, now).reason,
    'This trip has already started.',
  )
  // departure + duration in the past => displayed as completed
  assert.equal(
    cancellationInfo(booking('2026-11-20'), pkg, now).reason,
    'This trip is already over.',
  )
  assert.equal(cancellationInfo(booking('2027-01-05', 'cancelled'), pkg, now).allowed, false)
  assert.equal(cancellationInfo(booking('not-a-date'), pkg, now).allowed, false)
})

test('tabs group bookings by displayed status', () => {
  assert.equal(bookingGroup('confirmed'), 'upcoming')
  assert.equal(bookingGroup('pending'), 'upcoming')
  assert.equal(bookingGroup('completed'), 'past')
  assert.equal(bookingGroup('cancelled'), 'cancelled')
})

test('myBookings only lists the current customer bookings', () => {
  useAuthStore().setSession('usr_002')
  const ids = useBookingStore()
    .myBookings.map((b) => b.id)
    .sort()
  assert.deepEqual(ids, ['bkg_001', 'bkg_002'])
})

test('cancel() saves the cancelled status and the refund', () => {
  useAuthStore().setSession('usr_002')
  const store = useBookingStore()
  // bkg_002 leaves in 45 days: full refund
  const cancelled = store.cancel('bkg_002')
  assert.equal(cancelled.status, 'cancelled')
  assert.equal(cancelled.refund.rate, 1)
  assert.equal(cancelled.refund.amount, 1968)
  assert.equal(cancelled.refund.date, cancelled.cancelledAt)
  const stored = JSON.parse(localStorage.getItem('ta_bookings')).find((b) => b.id === 'bkg_002')
  assert.equal(stored.status, 'cancelled')
  assert.throws(() => store.cancel('bkg_002'), /already cancelled/)
})

test('cancel() refuses other customers, completed trips and unknown bookings', () => {
  useAuthStore().setSession('usr_003')
  const store = useBookingStore()
  assert.throws(() => store.cancel('bkg_002'), /cannot cancel this booking/)
  useAuthStore().setSession('usr_002')
  assert.throws(() => store.cancel('bkg_001'), /already over/)
  assert.throws(() => store.cancel('missing'), /not found/)
  assert.equal(store.getById('bkg_002').status, 'confirmed')
})
