// Pure helpers for the admin portal. They never throw on incomplete records
// (missing departures, travelers…) because localStorage data can be edited by hand.

export const ACTIVE_BOOKING_STATUSES = Object.freeze(['pending', 'confirmed'])

/** Local calendar date as YYYY-MM-DD (same format as departure dates). */
export function todayISO(now = new Date()) {
  const pad = (n) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export function travelerCount(booking) {
  const adults = Number(booking?.travelers?.adults) || 0
  const children = Number(booking?.travelers?.children) || 0
  return adults + children
}

/** Travelers of non-cancelled bookings on one departure of a package. */
export function bookedSeats(bookings, packageId, date) {
  return (bookings ?? [])
    .filter(
      (b) => b?.packageId === packageId && b.departureDate === date && b.status !== 'cancelled',
    )
    .reduce((sum, b) => sum + travelerCount(b), 0)
}

/** Seats left over all upcoming departures (today included). */
export function upcomingSeatsLeft(pkg, bookings, today = todayISO()) {
  return (Array.isArray(pkg?.departures) ? pkg.departures : [])
    .filter((d) => typeof d?.date === 'string' && d.date >= today)
    .reduce(
      (sum, d) => sum + Math.max(0, (Number(d.seats) || 0) - bookedSeats(bookings, pkg.id, d.date)),
      0,
    )
}

/** A booking that still matters: pending/confirmed with a departure not yet passed. */
export function isActiveBooking(booking, today = todayISO()) {
  return (
    ACTIVE_BOOKING_STATUSES.includes(booking?.status) &&
    typeof booking.departureDate === 'string' &&
    booking.departureDate >= today
  )
}

export function activeBookingsFor(packageId, bookings, today = todayISO()) {
  return (bookings ?? []).filter((b) => b?.packageId === packageId && isActiveBooking(b, today))
}

export function formatPrice(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return '—'
  return new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(amount)
}
