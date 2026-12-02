// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  BOOKING_CSV_HEADERS,
  bookingRevenue,
  bookingsByStatus,
  bookingsToCsv,
  dashboardKpis,
  revenueByMonth,
  topPackages,
} from '../src/utils/adminDashboard.js'

const today = '2026-12-01'
const packages = [
  { id: 'p1', title: 'Lisbon', durationDays: 5, active: true },
  { id: 'p2', title: 'Bali, "deluxe"', durationDays: 8, active: false },
]
const users = [
  { id: 'a1', role: 'admin' },
  { id: 'u1', role: 'customer', firstName: 'Alice', lastName: 'Martin', email: 'alice@x.io' },
]
const bookings = [
  {
    id: 'b1',
    reference: 'TA-1',
    userId: 'u1',
    packageId: 'p1',
    departureDate: '2027-01-10',
    status: 'confirmed',
    price: { total: 1000 },
    createdAt: '2026-11-03T10:00:00Z',
  },
  {
    id: 'b2',
    reference: 'TA-2',
    userId: 'u1',
    packageId: 'p2',
    departureDate: '2027-02-10',
    status: 'pending',
    price: { total: 500 },
    createdAt: '2026-11-20T10:00:00Z',
  },
  {
    id: 'b3',
    reference: 'TA-3',
    userId: 'u1',
    packageId: 'p1',
    departureDate: '2027-03-01',
    status: 'cancelled',
    price: { total: 400 },
    refund: { amount: 200 },
    createdAt: '2026-10-05T10:00:00Z',
  },
  {
    id: 'b4',
    reference: '=HACK()',
    userId: 'u1',
    packageId: 'p1',
    departureDate: '2026-06-01',
    status: 'completed',
    price: { total: 300 },
    createdAt: '2026-05-01T10:00:00Z',
  },
]

test('bookingRevenue keeps the non-refunded part of a cancellation', () => {
  assert.equal(bookingRevenue(bookings[0]), 1000)
  assert.equal(bookingRevenue(bookings[2]), 200)
  assert.equal(
    bookingRevenue({ status: 'cancelled', price: { total: 50 }, refund: { amount: 80 } }),
    0,
  )
  assert.equal(bookingRevenue(null), 0)
})

test('dashboardKpis', () => {
  const k = dashboardKpis({ packages, bookings, users }, today)
  assert.equal(k.activePackages, 1)
  assert.equal(k.totalBookings, 4)
  assert.equal(k.upcomingBookings, 2)
  assert.equal(k.pendingBookings, 1)
  assert.equal(k.customers, 1)
  assert.equal(k.revenue, 2000)
  assert.equal(k.averageBasket, 600)
  assert.equal(k.cancellationRate, 25)
})

test('dashboardKpis on empty data', () => {
  const k = dashboardKpis({}, today)
  assert.equal(k.revenue, 0)
  assert.equal(k.averageBasket, 0)
  assert.equal(k.cancellationRate, 0)
})

test('bookingsByStatus follows the status order', () => {
  assert.deepEqual(bookingsByStatus(bookings), [
    { status: 'pending', count: 1 },
    { status: 'confirmed', count: 1 },
    { status: 'cancelled', count: 1 },
    { status: 'completed', count: 1 },
  ])
})

test('revenueByMonth groups the last months by booking date', () => {
  const months = revenueByMonth(bookings, 3, new Date(2026, 11, 2))
  assert.deepEqual(
    months.map((m) => [m.key, m.bookings, m.revenue]),
    [
      ['2026-10', 1, 200],
      ['2026-11', 2, 1500],
      ['2026-12', 0, 0],
    ],
  )
})

test('topPackages ranks by revenue', () => {
  const top = topPackages(packages, bookings)
  assert.deepEqual(
    top.map((p) => [p.id, p.bookings, p.revenue]),
    [
      ['p1', 3, 1500],
      ['p2', 1, 500],
    ],
  )
  assert.equal(topPackages(packages, bookings, 1).length, 1)
})

test('bookingsToCsv: header, quoting and formula neutralisation', () => {
  const csv = bookingsToCsv(bookings, packages, users, today)
  const lines = csv.split('\r\n')
  assert.equal(lines.length, 5)
  assert.equal(lines[0], BOOKING_CSV_HEADERS.join(','))
  assert.ok(lines[1].startsWith('TA-1,Alice Martin,alice@x.io,Lisbon,2027-01-10,2027-01-15,'))
  assert.ok(lines[2].includes('"Bali, ""deluxe"""'))
  assert.ok(lines[3].includes(',400,200,cancelled,'))
  assert.ok(lines[4].startsWith("'=HACK()"))
})
