// Booking records (T18 - Simo): reference, frozen price, simulated payment.
// See docs/DATA_MODEL.md "Booking".
import { computePrice } from './pricing.js'

const REFERENCE = /^TA-\d{4}-(\d+)$/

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
