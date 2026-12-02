// Admin dashboard figures and CSV export (T29). Pure functions, tested in tests/admin-dashboard.test.mjs.
import { BOOKING_STATUSES, buildBookingRows } from './adminBookings.js'
import { isActiveBooking, todayISO } from './adminPackages.js'

const money = (value) => Number(value) || 0
const round2 = (value) => Math.round(value * 100) / 100

/** Money kept by the agency: totals of non-cancelled bookings + what was not refunded on cancelled ones. */
export function bookingRevenue(booking) {
  const total = money(booking?.price?.total)
  if (booking?.status !== 'cancelled') return total
  return Math.max(0, total - money(booking.refund?.amount))
}

export function dashboardKpis({ packages = [], bookings = [], users = [] }, today = todayISO()) {
  const list = bookings.filter((b) => b && typeof b === 'object')
  const kept = list.filter((b) => b.status !== 'cancelled')
  const revenue = round2(list.reduce((sum, b) => sum + bookingRevenue(b), 0))
  return {
    activePackages: packages.filter((p) => p?.active !== false).length,
    totalBookings: list.length,
    upcomingBookings: list.filter((b) => isActiveBooking(b, today)).length,
    pendingBookings: list.filter((b) => b.status === 'pending').length,
    customers: users.filter((u) => u?.role === 'customer').length,
    revenue,
    averageBasket: kept.length
      ? round2(kept.reduce((sum, b) => sum + money(b.price?.total), 0) / kept.length)
      : 0,
    cancellationRate: list.length
      ? Math.round((list.filter((b) => b.status === 'cancelled').length / list.length) * 100)
      : 0,
  }
}

/** Number of bookings per stored status, in the BOOKING_STATUSES order. */
export function bookingsByStatus(bookings = []) {
  return BOOKING_STATUSES.map((status) => ({
    status,
    count: bookings.filter((b) => b?.status === status).length,
  }))
}

/** Revenue and bookings per creation month, for the last `months` months (oldest first). */
export function revenueByMonth(bookings = [], months = 6, now = new Date()) {
  const buckets = []
  for (let i = months - 1; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1)
    const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`
    buckets.push({
      key,
      label: d.toLocaleString('en-GB', { month: 'short' }),
      revenue: 0,
      bookings: 0,
    })
  }
  const byKey = new Map(buckets.map((b) => [b.key, b]))
  for (const booking of bookings) {
    const bucket = byKey.get(String(booking?.createdAt ?? '').slice(0, 7))
    if (!bucket) continue
    bucket.bookings += 1
    bucket.revenue = round2(bucket.revenue + bookingRevenue(booking))
  }
  return buckets
}

/** Packages ranked by revenue (ties: more bookings first). */
export function topPackages(packages = [], bookings = [], limit = 5) {
  const stats = new Map()
  for (const b of bookings) {
    if (!b?.packageId) continue
    const s = stats.get(b.packageId) ?? { bookings: 0, revenue: 0 }
    s.bookings += 1
    s.revenue = round2(s.revenue + bookingRevenue(b))
    stats.set(b.packageId, s)
  }
  const titles = new Map(packages.map((p) => [p?.id, p?.title]))
  return [...stats.entries()]
    .map(([id, s]) => ({ id, title: titles.get(id) ?? 'Deleted package', ...s }))
    .sort((a, b) => b.revenue - a.revenue || b.bookings - a.bookings)
    .slice(0, limit)
}

function csvCell(value) {
  const text = String(value ?? '')
  // Neutralise spreadsheet formulas, then quote when needed.
  const safe = /^[=+\-@]/.test(text) ? `'${text}` : text
  return /[",;\n\r]/.test(safe) ? `"${safe.replace(/"/g, '""')}"` : safe
}

export const BOOKING_CSV_HEADERS = Object.freeze([
  'Reference',
  'Client',
  'Email',
  'Package',
  'Departure',
  'Return',
  'Travelers',
  'Total (EUR)',
  'Refund (EUR)',
  'Status',
  'Created at',
])

/** CSV of the bookings (UTF-8 BOM added by the caller for Excel). */
export function bookingsToCsv(bookings = [], packages = [], users = [], today = todayISO()) {
  const refunds = new Map(bookings.map((b) => [String(b?.id ?? ''), b?.refund?.amount]))
  const lines = buildBookingRows(bookings, packages, users, today).map((row) =>
    [
      row.reference,
      row.clientName,
      row.clientEmail,
      row.packageTitle,
      row.departure ?? '',
      row.returnDate ?? '',
      row.travelers,
      row.total ?? '',
      refunds.get(row.id) ?? '',
      row.status,
      row.createdAt.slice(0, 10),
    ]
      .map(csvCell)
      .join(','),
  )
  return [BOOKING_CSV_HEADERS.map(csvCell).join(','), ...lines].join('\r\n')
}
