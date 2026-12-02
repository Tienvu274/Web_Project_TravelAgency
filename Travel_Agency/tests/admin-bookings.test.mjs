// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  addDays,
  buildBookingRows,
  displayStatus,
  filterRows,
  sortRows,
  allowedStatusChanges,
  statusChangePatch,
} from '../src/utils/adminBookings.js'

const today = '2026-12-01'
const packages = [
  { id: 'p1', title: 'Discover Lisbon', durationDays: 5, active: true },
  { id: 'p2', title: 'Discover Bali', durationDays: 8, active: false },
]
const users = [
  { id: 'u1', firstName: 'Alice', lastName: 'Martin', email: 'alice@example.com' },
  { id: 'u2', firstName: 'Émile', lastName: 'Zola', email: 'emile@example.com' },
]
const bookings = [
  {
    id: 'b1',
    reference: 'TA-2026-0001',
    userId: 'u1',
    packageId: 'p1',
    departureDate: '2027-01-10',
    travelers: { adults: 2, children: 1 },
    price: { total: 1968 },
    status: 'confirmed',
  },
  {
    id: 'b2',
    reference: 'TA-2026-0002',
    userId: 'u2',
    packageId: 'p2',
    departureDate: '2026-11-01',
    travelers: { adults: 1 },
    price: { total: 990 },
    status: 'confirmed',
  },
  {
    id: 'b3',
    reference: 'TA-2026-0003',
    userId: 'ghost',
    packageId: 'gone',
    departureDate: 'not-a-date',
    status: 'cancelled',
  },
  null,
]

test('addDays handles month/year boundaries and invalid input', () => {
  assert.equal(addDays('2026-12-29', 5), '2027-01-03')
  assert.equal(addDays('2028-02-27', 2), '2028-02-29')
  assert.equal(addDays('bad', 2), null)
})

test('displayStatus marks ended trips as completed but keeps cancelled', () => {
  assert.equal(displayStatus(bookings[0], packages[0], today), 'confirmed')
  assert.equal(displayStatus(bookings[1], packages[1], today), 'completed')
  assert.equal(displayStatus(bookings[2], null, today), 'cancelled')
  assert.equal(displayStatus({ status: 'weird' }, null, today), 'unknown')
  // trip still in progress (departed 2026-11-28, 5 days) -> not completed
  assert.equal(
    displayStatus({ status: 'confirmed', departureDate: '2026-11-28' }, packages[0], today),
    'confirmed',
  )
})

test('buildBookingRows never crashes on deleted users/packages or broken records', () => {
  const rows = buildBookingRows(bookings, packages, users, today)
  assert.equal(rows.length, 3)
  const [r1, r2, r3] = rows
  assert.equal(r1.clientName, 'Alice Martin')
  assert.equal(r1.returnDate, '2027-01-15')
  assert.equal(r1.travelers, 3)
  assert.equal(r1.travelersLabel, '2 adults, 1 child')
  assert.equal(r2.packageInactive, true)
  assert.equal(r3.clientName, 'Deleted user')
  assert.equal(r3.clientMissing, true)
  assert.equal(r3.packageTitle, 'Deleted package')
  assert.equal(r3.departure, null)
  assert.equal(r3.total, null)
  assert.equal(r3.travelersLabel, '0 adults')
  assert.deepEqual(buildBookingRows(undefined, undefined, undefined, today), [])
})

test('filterRows: search is case- and accent-insensitive, combined with status', () => {
  const rows = buildBookingRows(bookings, packages, users, today)
  assert.equal(filterRows(rows, { query: 'emile' }).length, 1)
  assert.equal(filterRows(rows, { query: '  LISBON ' }).length, 1)
  assert.equal(filterRows(rows, { query: 'ta-2026' }).length, 3)
  assert.equal(filterRows(rows, { query: 'alice@' }).length, 1)
  assert.equal(filterRows(rows, { status: 'completed' }).length, 1)
  assert.equal(filterRows(rows, { status: 'cancelled', query: 'deleted' }).length, 1)
  assert.equal(filterRows(rows, { status: 'pending' }).length, 0)
})

test('sortRows sorts by departure, invalid dates last, without mutating input', () => {
  const rows = buildBookingRows(bookings, packages, users, today)
  const before = rows.map((r) => r.id)
  assert.deepEqual(
    sortRows(rows, 'asc').map((r) => r.id),
    ['b2', 'b1', 'b3'],
  )
  assert.deepEqual(
    sortRows(rows, 'desc').map((r) => r.id),
    ['b1', 'b2', 'b3'],
  )
  assert.deepEqual(
    rows.map((r) => r.id),
    before,
  )
})

test('allowedStatusChanges (T24)', () => {
  const pkg = { id: 'p1', durationDays: 5 }
  const b = (status, departureDate) => ({ status, departureDate })
  assert.deepEqual(allowedStatusChanges(b('pending', '2027-01-10'), pkg, today), [
    'confirmed',
    'cancelled',
  ])
  assert.deepEqual(allowedStatusChanges(b('pending', '2026-11-20'), pkg, today), ['cancelled'])
  assert.deepEqual(allowedStatusChanges(b('confirmed', '2027-01-10'), pkg, today), ['cancelled'])
  // trip running (started 28/11, ends 03/12): nothing to do yet
  assert.deepEqual(allowedStatusChanges(b('confirmed', '2026-11-28'), pkg, today), [])
  assert.deepEqual(allowedStatusChanges(b('confirmed', '2026-11-01'), pkg, today), ['completed'])
  assert.deepEqual(allowedStatusChanges(b('cancelled', '2027-01-10'), pkg, today), [])
  assert.deepEqual(allowedStatusChanges(b('completed', '2026-11-01'), pkg, today), [])
  assert.deepEqual(allowedStatusChanges(null, pkg, today), [])
})

test('statusChangePatch: agency cancellation refunds in full, invalid changes throw', () => {
  const now = new Date('2026-12-01T12:00:00Z')
  const pkg = { id: 'p1', durationDays: 5 }
  const booking = { status: 'confirmed', departureDate: '2027-01-10', price: { total: 1968 } }
  const patch = statusChangePatch(booking, 'cancelled', pkg, now)
  assert.equal(patch.status, 'cancelled')
  assert.equal(patch.cancelledBy, 'agency')
  assert.deepEqual(patch.refund, { amount: 1968, rate: 1, date: now.toISOString() })
  assert.deepEqual(statusChangePatch({ ...booking, status: 'pending' }, 'confirmed', pkg, now), {
    status: 'confirmed',
  })
  assert.throws(() => statusChangePatch(booking, 'completed', pkg, now), /Cannot change/)
  assert.throws(() => statusChangePatch({ status: 'cancelled' }, 'confirmed', pkg, now))
})
