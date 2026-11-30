// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  activeBookingsFor,
  bookedSeats,
  isActiveBooking,
  todayISO,
  upcomingSeatsLeft,
} from '../src/utils/adminPackages.js'

const today = '2026-12-01'
const pkg = {
  id: 'pkg_1',
  departures: [
    { date: '2026-11-01', seats: 20 },
    { date: '2026-12-01', seats: 10 },
    { date: '2027-01-10', seats: 5 },
  ],
}
const bookings = [
  {
    packageId: 'pkg_1',
    departureDate: '2026-12-01',
    status: 'confirmed',
    travelers: { adults: 2, children: 1 },
  },
  {
    packageId: 'pkg_1',
    departureDate: '2026-12-01',
    status: 'cancelled',
    travelers: { adults: 4 },
  },
  { packageId: 'pkg_1', departureDate: '2027-01-10', status: 'pending', travelers: { adults: 9 } },
  {
    packageId: 'pkg_2',
    departureDate: '2026-12-01',
    status: 'confirmed',
    travelers: { adults: 1 },
  },
  {
    packageId: 'pkg_1',
    departureDate: '2026-11-01',
    status: 'completed',
    travelers: { adults: 2 },
  },
]

test('todayISO uses local YYYY-MM-DD', () => {
  assert.equal(todayISO(new Date(2026, 0, 5, 23, 59)), '2026-01-05')
})

test('bookedSeats ignores cancelled bookings and other packages', () => {
  assert.equal(bookedSeats(bookings, 'pkg_1', '2026-12-01'), 3)
  assert.equal(bookedSeats(undefined, 'pkg_1', '2026-12-01'), 0)
})

test('upcomingSeatsLeft counts only future departures and never goes negative', () => {
  // 2026-12-01: 10 - 3 = 7 ; 2027-01-10: 5 - 9 -> 0 ; past departure ignored
  assert.equal(upcomingSeatsLeft(pkg, bookings, today), 7)
})

test('upcomingSeatsLeft survives incomplete packages', () => {
  assert.equal(upcomingSeatsLeft({ id: 'x' }, bookings, today), 0)
  assert.equal(upcomingSeatsLeft({ id: 'x', departures: [{ seats: 3 }, null] }, [], today), 0)
  assert.equal(upcomingSeatsLeft(null, [], today), 0)
})

test('isActiveBooking: pending/confirmed with departure today or later', () => {
  assert.equal(isActiveBooking(bookings[0], today), true)
  assert.equal(isActiveBooking(bookings[1], today), false)
  assert.equal(isActiveBooking(bookings[4], today), false)
  assert.equal(isActiveBooking({ status: 'confirmed', departureDate: '2026-11-30' }, today), false)
  assert.equal(isActiveBooking({ status: 'confirmed' }, today), false)
  assert.equal(isActiveBooking(null, today), false)
})

test('activeBookingsFor filters by package', () => {
  assert.equal(activeBookingsFor('pkg_1', bookings, today).length, 2)
  assert.equal(activeBookingsFor('nope', bookings, today).length, 0)
})
