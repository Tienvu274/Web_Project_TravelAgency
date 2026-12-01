// Booking records (T18, T23 - Simo): reference, frozen price, simulated payment, cancellation.
// See docs/DATA_MODEL.md "Booking" and "Business rules".
import { computePrice, daysBetween, refundFor } from './pricing.js'
import { displayStatus } from './adminBookings.js'
import { todayISO } from './adminPackages.js'
import { isValidISODate } from './packageForm.js'

const REFERENCE = /^TA-\d{4}-(\d+)$/
export const CANCELLABLE_STATUSES = Object.freeze(['pending', 'confirmed'])

/**
 * Can the customer cancel this booking today, and how much is refunded?
 * Only pending/confirmed trips that have not started yet; refund from refundFor()
 * (> 30 days: 100 %, 7 to 30 days: 50 %, < 7 days: 0 %).
 */
export function cancellationInfo(booking, pkg, now = new Date()) {
  const refused = (reason) => ({ allowed: false, reason, days: null, rate: 0, amount: 0 })
  const today = todayISO(now)
  const status = displayStatus(booking, pkg, today)
  if (status === 'cancelled') return refused('This booking is already cancelled.')
  if (status === 'completed') return refused('This trip is already over.')
  if (!CANCELLABLE_STATUSES.includes(status)) return refused('This booking cannot be cancelled.')
  if (!isValidISODate(booking.departureDate) || booking.departureDate <= today)
    return refused('This trip has already started.')
  const { rate, amount } = refundFor(booking, pkg, now)
  return { allowed: true, reason: '', days: daysBetween(now, booking.departureDate), rate, amount }
}

export function refundPolicy(rate) {
  if (rate === 1) return 'more than 30 days before departure: full refund'
  if (rate === 0.5) return '7 to 30 days before departure: 50 % refund'
  return 'less than 7 days before departure: no refund'
}

/** Tab of "My bookings" for a displayed status. */
export function bookingGroup(status) {
  if (CANCELLABLE_STATUSES.includes(status)) return 'upcoming'
  if (status === 'completed') return 'past'
  if (status === 'cancelled') return 'cancelled'
  return 'other'
}

/** Next reference "TA-<year>-<sequence>", the sequence following the highest existing one. */
export function nextReference(bookings = [], now = new Date()) {
  const last = (bookings ?? []).reduce((max, booking) => {
    const match = REFERENCE.exec(booking?.reference ?? '')
    return match ? Math.max(max, Number(match[1])) : max
  }, 0)
  return `TA-${now.getFullYear()}-${String(last + 1).padStart(4, '0')}`
}

/** Only the last 4 digits of the card are kept, never the full number or the CVC. */
export function cardLast4(number) {
  return String(number ?? '')
    .replace(/\D/g, '')
    .slice(-4)
}

/**
 * Booking saved after the simulated payment (id, createdAt and reference are added by the store).
 * The price is computed once here and frozen: later package or promo changes do not affect it.
 */
export function buildBooking({ pkg, draft, promo = null, card, userId, now = new Date() }) {
  const adults = Number(draft.adults)
  const children = Number(draft.children)
  const chosen = draft.optionIds ?? []
  const optionIds = (pkg.options ?? [])
    .map((option) => option.id)
    .filter((id) => chosen.includes(id))
  return {
    userId,
    packageId: pkg.id,
    departureDate: draft.date,
    travelers: { adults, children },
    travelerNames: (draft.names ?? []).map((name) => String(name).trim().replace(/\s+/g, ' ')),
    optionIds,
    promoCode: promo ? promo.code : null,
    price: computePrice(pkg, { adults, children }, optionIds, promo),
    status: 'confirmed',
    payment: { method: 'card', last4: cardLast4(card.number), paidAt: now.toISOString() },
    refund: null,
    cancelledAt: null,
  }
}

/** "2026-12-20" -> "20 Dec 2026" (same day in every timezone). */
export function formatDay(isoDate) {
  if (typeof isoDate !== 'string' || !/^\d{4}-\d{2}-\d{2}/.test(isoDate)) return '—'
  const date = new Date(`${isoDate.slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  }).format(date)
}

/** ISO timestamp -> local calendar day, e.g. "30 Nov 2026". */
export function formatTimestamp(value) {
  const date = new Date(value)
  if (typeof value !== 'string' || Number.isNaN(date.getTime())) return '—'
  return new Intl.DateTimeFormat('en-GB', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date)
}

export function travelersLabel(travelers) {
  const adults = Number(travelers?.adults) || 0
  const children = Number(travelers?.children) || 0
  const parts = [`${adults} adult${adults === 1 ? '' : 's'}`]
  if (children) parts.push(`${children} child${children === 1 ? '' : 'ren'}`)
  return parts.join(', ')
}

/** Labels of the chosen options, "× n" for options priced per person. */
export function optionLabels(booking, pkg) {
  const people =
    (Number(booking?.travelers?.adults) || 0) + (Number(booking?.travelers?.children) || 0)
  return (booking?.optionIds ?? []).map((id) => {
    const option = (pkg?.options ?? []).find((item) => item.id === id)
    if (!option) return id
    return option.perPerson ? `${option.label} × ${people}` : option.label
  })
}
