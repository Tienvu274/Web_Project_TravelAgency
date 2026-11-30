// Form model + validation for the admin package editor (create / edit share it).
import { ACTIVE_BOOKING_STATUSES, bookedSeats, todayISO } from './adminPackages.js'

export const CATEGORIES = Object.freeze(['city', 'beach', 'mountain', 'adventure', 'culture'])
const MAX_TITLE = 100
const MAX_DURATION = 365

export function emptyPackageForm() {
  return {
    title: '',
    destination: '',
    country: '',
    category: '',
    description: '',
    image: '',
    durationDays: '',
    pricePerAdult: '',
    childDiscountPercent: 30,
    departures: [],
    featured: false,
    active: true,
  }
}

export function formFromPackage(pkg) {
  const form = emptyPackageForm()
  const str = (v) => (typeof v === 'string' ? v : '')
  return {
    ...form,
    title: str(pkg.title),
    destination: str(pkg.destination),
    country: str(pkg.country),
    category: CATEGORIES.includes(pkg.category) ? pkg.category : '',
    description: str(pkg.description),
    image: Array.isArray(pkg.images) && typeof pkg.images[0] === 'string' ? pkg.images[0] : '',
    durationDays: pkg.durationDays ?? '',
    pricePerAdult: pkg.pricePerAdult ?? '',
    childDiscountPercent: Number.isFinite(Number(pkg.childDiscount))
      ? Math.round(Number(pkg.childDiscount) * 1000) / 10
      : 30,
    departures: (Array.isArray(pkg.departures) ? pkg.departures : [])
      .filter((d) => d && typeof d === 'object')
      .map((d) => ({ date: str(d.date), seats: d.seats ?? '' })),
    featured: Boolean(pkg.featured),
    active: pkg.active !== false,
  }
}

const isBlank = (v) => v === '' || v === null || v === undefined || String(v).trim() === ''
const toNumber = (v) => (isBlank(v) ? NaN : Number(v))

export function isValidISODate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const d = new Date(`${value}T00:00:00Z`)
  return !Number.isNaN(d.getTime()) && d.toISOString().slice(0, 10) === value
}

function isHttpUrl(value) {
  try {
    return ['http:', 'https:'].includes(new URL(value).protocol)
  } catch {
    return false
  }
}

/**
 * @param form           current form values
 * @param context.packageId       id when editing (null when creating)
 * @param context.originalDates   departure dates already saved on the package
 * @param context.bookings        all bookings (to protect booked seats/departures)
 * @param context.today           YYYY-MM-DD
 * @returns {{ fields: Record<string,string>, departures: Array<{date?:string,seats?:string}>, departuresGeneral: string[], valid: boolean }}
 */
export function validatePackageForm(form, context = {}) {
  const { packageId = null, originalDates = [], bookings = [], today = todayISO() } = context
  const fields = {}
  const required = (key, label) => {
    if (isBlank(form[key])) fields[key] = `${label} is required.`
  }
  required('title', 'Title')
  required('destination', 'Destination')
  required('country', 'Country')
  required('description', 'Description')
  if (!fields.title && form.title.trim().length > MAX_TITLE)
    fields.title = `Title must be at most ${MAX_TITLE} characters.`
  if (!CATEGORIES.includes(form.category)) fields.category = 'Choose a category.'
  if (!isBlank(form.image) && !isHttpUrl(form.image.trim()))
    fields.image = 'Image must be an http(s) URL.'

  const price = toNumber(form.pricePerAdult)
  if (isBlank(form.pricePerAdult)) fields.pricePerAdult = 'Price is required.'
  else if (!Number.isFinite(price) || price <= 0)
    fields.pricePerAdult = 'Price must be greater than 0.'

  const duration = toNumber(form.durationDays)
  if (isBlank(form.durationDays)) fields.durationDays = 'Duration is required.'
  else if (!Number.isInteger(duration) || duration <= 0)
    fields.durationDays = 'Duration must be a whole number of days greater than 0.'
  else if (duration > MAX_DURATION)
    fields.durationDays = `Duration must be at most ${MAX_DURATION} days.`

  const discount = toNumber(form.childDiscountPercent)
  if (isBlank(form.childDiscountPercent))
    fields.childDiscountPercent = 'Child discount is required.'
  else if (!Number.isFinite(discount) || discount < 0 || discount > 100)
    fields.childDiscountPercent = 'Child discount must be between 0 and 100 %.'

  const seen = new Map()
  for (const d of form.departures) seen.set(d.date, (seen.get(d.date) ?? 0) + 1)
  const departures = form.departures.map((d) => {
    const errors = {}
    if (isBlank(d.date)) errors.date = 'Date is required.'
    else if (!isValidISODate(d.date)) errors.date = 'Invalid date.'
    else if (seen.get(d.date) > 1) errors.date = 'This date is already listed.'
    else if (d.date < today && !originalDates.includes(d.date))
      errors.date = 'A new departure must be today or later.'

    const seats = toNumber(d.seats)
    if (isBlank(d.seats)) errors.seats = 'Seats are required.'
    else if (!Number.isInteger(seats) || seats < 0)
      errors.seats = 'Seats must be a whole number ≥ 0.'
    else if (packageId && !errors.date) {
      const booked = bookedSeats(bookings, packageId, d.date)
      if (seats < booked) errors.seats = `${booked} seats are already booked on this date.`
    }
    return errors
  })

  const departuresGeneral = []
  if (packageId) {
    const kept = new Set(form.departures.map((d) => d.date))
    for (const date of originalDates) {
      if (kept.has(date) || date < today) continue
      const active = bookings.filter(
        (b) =>
          b?.packageId === packageId &&
          b.departureDate === date &&
          ACTIVE_BOOKING_STATUSES.includes(b.status),
      ).length
      if (active)
        departuresGeneral.push(
          `Departure ${date} has ${active} active booking(s) and cannot be removed.`,
        )
    }
  }

  const valid =
    !Object.keys(fields).length &&
    departures.every((e) => !Object.keys(e).length) &&
    !departuresGeneral.length
  return { fields, departures, departuresGeneral, valid }
}

/** Builds the fields saved in the store. Unknown fields of `existing` (options…) are kept. */
export function packageFromForm(form, existing = null) {
  const image = form.image.trim()
  const otherImages = Array.isArray(existing?.images) ? existing.images.slice(1) : []
  return {
    title: form.title.trim(),
    destination: form.destination.trim(),
    country: form.country.trim(),
    category: form.category,
    description: form.description.trim(),
    images: image ? [image, ...otherImages] : otherImages,
    durationDays: Number(form.durationDays),
    pricePerAdult: Number(form.pricePerAdult),
    childDiscount: Math.round(Number(form.childDiscountPercent) * 10) / 1000,
    departures: form.departures
      .map((d) => ({ date: d.date, seats: Number(d.seats) }))
      .sort((a, b) => a.date.localeCompare(b.date)),
    options: Array.isArray(existing?.options) ? existing.options : [],
    featured: Boolean(form.featured),
    active: Boolean(form.active),
  }
}
