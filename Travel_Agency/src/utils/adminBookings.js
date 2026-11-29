// Read-only view model for the admin bookings table (T20).
// Every lookup is defensive: a booking may reference a deleted user/package
// or contain hand-edited data in localStorage.
import { isValidISODate } from './packageForm.js'
import { todayISO, travelerCount } from './adminPackages.js'

export const BOOKING_STATUSES = Object.freeze(['pending', 'confirmed', 'cancelled', 'completed'])

export function addDays(isoDate, days) {
  if (!isValidISODate(isoDate) || !Number.isInteger(days)) return null
  const d = new Date(`${isoDate}T00:00:00Z`)
  d.setUTCDate(d.getUTCDate() + days)
  return d.toISOString().slice(0, 10)
}

/** DATA_MODEL: a non-cancelled booking whose departure + duration is past is shown as completed. */
export function displayStatus(booking, pkg, today = todayISO()) {
  const status = BOOKING_STATUSES.includes(booking?.status) ? booking.status : 'unknown'
  if (status === 'cancelled' || status === 'completed' || status === 'unknown') return status
  const duration = Number(pkg?.durationDays)
  const end = addDays(booking.departureDate, Number.isInteger(duration) ? duration : 0)
  return end && end < today ? 'completed' : status
}

function travelersLabel(booking) {
  const adults = Number(booking?.travelers?.adults) || 0
  const children = Number(booking?.travelers?.children) || 0
  const parts = [`${adults} adult${adults === 1 ? '' : 's'}`]
  if (children) parts.push(`${children} child${children === 1 ? '' : 'ren'}`)
  return parts.join(', ')
}

export function buildBookingRows(bookings, packages, users, today = todayISO()) {
  const pkgById = new Map((packages ?? []).map((p) => [p?.id, p]))
  const userById = new Map((users ?? []).map((u) => [u?.id, u]))
  return (bookings ?? [])
    .filter((b) => b && typeof b === 'object')
    .map((b) => {
      const pkg = pkgById.get(b.packageId) ?? null
      const user = userById.get(b.userId) ?? null
      const fullName = user ? [user.firstName, user.lastName].filter(Boolean).join(' ') : ''
      const duration = Number(pkg?.durationDays)
      const departure = isValidISODate(b.departureDate) ? b.departureDate : null
      const total = Number(b.price?.total)
      return {
        id: String(b.id ?? ''),
        reference: b.reference || b.id || '—',
        clientName: user ? fullName || user.email || user.id : 'Deleted user',
        clientEmail: user?.email ?? '',
        clientMissing: !user,
        packageTitle: pkg ? pkg.title || pkg.id : 'Deleted package',
        packageMissing: !pkg,
        packageInactive: Boolean(pkg) && pkg.active === false,
        departure,
        returnDate:
          departure && Number.isInteger(duration) && duration > 0
            ? addDays(departure, duration)
            : null,
        createdAt: typeof b.createdAt === 'string' ? b.createdAt : '',
        travelers: travelerCount(b),
        travelersLabel: travelersLabel(b),
        total: Number.isFinite(total) ? total : null,
        status: displayStatus(b, pkg, today),
        rawId: { user: b.userId ?? '', package: b.packageId ?? '' },
      }
    })
}

const normalize = (s) =>
  String(s ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim()

export function filterRows(rows, { query = '', status = 'all' } = {}) {
  const q = normalize(query)
  return rows.filter((row) => {
    if (status !== 'all' && row.status !== status) return false
    if (!q) return true
    return [row.reference, row.clientName, row.clientEmail, row.packageTitle].some((field) =>
      normalize(field).includes(q),
    )
  })
}

/** Sort by departure date; rows without a valid date always go last. Stable. */
export function sortRows(rows, direction = 'desc') {
  const sign = direction === 'asc' ? 1 : -1
  return [...rows].sort((a, b) => {
    if (!a.departure && !b.departure) return 0
    if (!a.departure) return 1
    if (!b.departure) return -1
    return sign * a.departure.localeCompare(b.departure) || a.reference.localeCompare(b.reference)
  })
}
