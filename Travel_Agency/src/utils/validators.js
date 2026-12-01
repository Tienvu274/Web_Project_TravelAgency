// Form validators (T13 - Simo). Each returns an object of errors: {} means valid.
import { toDay } from './pricing.js'

export const MAX_TRAVELERS = 9

/** Seats still free on a departure = seats - travelers of non-cancelled bookings. */
export function seatsLeft(pkg, date, bookings = []) {
  const dep = (pkg?.departures || []).find((d) => d.date === date)
  if (!dep) return 0
  const taken = bookings
    .filter((b) => b.packageId === pkg.id && b.departureDate === date && b.status !== 'cancelled')
    .reduce(
      (s, b) => s + (Number(b.travelers?.adults) || 0) + (Number(b.travelers?.children) || 0),
      0,
    )
  return Math.max(0, dep.seats - taken)
}

/** Step 1: departure date + number of travelers. */
export function validateTravelers(
  { date, adults, children },
  pkg,
  bookings = [],
  today = new Date(),
) {
  const errors = {}
  const a = Number(adults)
  const c = Number(children)

  if (!date) errors.date = 'Choose a departure date.'
  else if (!pkg?.departures?.some((departure) => departure.date === date))
    errors.date = 'Choose an available departure date.'
  else if (toDay(date) <= toDay(today)) errors.date = 'The departure date must be in the future.'

  if (!Number.isInteger(a) || a < 1) errors.adults = 'At least 1 adult is required.'
  if (!Number.isInteger(c) || c < 0) errors.children = 'Invalid number of children.'

  const total = a + c
  if (!errors.adults && !errors.children) {
    if (total > MAX_TRAVELERS) errors.travelers = `Maximum ${MAX_TRAVELERS} travelers per booking.`
    else if (date && !errors.date) {
      const left = seatsLeft(pkg, date, bookings)
      if (total > left) errors.travelers = `Only ${left} seat(s) left on this departure.`
    }
  }
  return errors
}

/** Step 2: one full name per traveler. */
export function validateNames(names = []) {
  const errors = {}
  names.forEach((n, i) => {
    if (!/^[\p{L}' -]{2,}\s+[\p{L}' -]{2,}$/u.test(String(n).trim()))
      errors[i] = 'Enter a first and last name.'
  })
  return errors
}

export function validateEmail(email) {
  return /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(email || '').trim())
}

/** Optional phone number: digits, spaces, "+", "-", ".", "()" with at least 6 digits. */
export function validatePhone(phone) {
  const value = String(phone ?? '').trim()
  if (!value) return true
  return /^\+?[\d\s().-]{6,20}$/.test(value) && value.replace(/\D/g, '').length >= 6
}

/** Profile form (T27): { firstName, lastName, email, phone }. */
export function validateProfile({ firstName, lastName, email, phone }) {
  const errors = {}
  const clean = (value) => String(value ?? '').trim()
  if (!clean(firstName) || clean(firstName).length > 100)
    errors.firstName = 'Enter your first name (100 characters max).'
  if (!clean(lastName) || clean(lastName).length > 100)
    errors.lastName = 'Enter your last name (100 characters max).'
  if (!validateEmail(email) || clean(email).length > 254)
    errors.email = 'Enter a valid email address.'
  if (!validatePhone(phone)) errors.phone = 'Invalid phone number.'
  return errors
}

/** Password change form (T27): { current, next, confirm }. */
export function validatePasswordChange({ current, next, confirm }) {
  const errors = {}
  if (!current) errors.current = 'Enter your current password.'
  if (typeof next !== 'string' || next.length < 8) errors.next = 'At least 8 characters.'
  else if (next === current) errors.next = 'Choose a password different from the current one.'
  if (confirm !== next) errors.confirm = 'Passwords do not match.'
  return errors
}

/** Luhn check (simulated payment, the card number is never stored). */
export function luhn(number) {
  const digits = String(number).replace(/\D/g, '')
  let sum = 0
  for (let i = 0; i < digits.length; i++) {
    let d = Number(digits[digits.length - 1 - i])
    if (i % 2 === 1) {
      d *= 2
      if (d > 9) d -= 9
    }
    sum += d
  }
  return digits.length >= 13 && sum % 10 === 0
}

/** Card form: { holder, number, expiry "MM/YY", cvc }. */
export function validateCard({ holder, number, expiry, cvc }, today = new Date()) {
  const errors = {}
  if (!holder || String(holder).trim().length < 3) errors.holder = 'Card holder name is required.'
  const digits = String(number || '').replace(/[\s-]/g, '')
  if (!/^\d{13,19}$/.test(digits) || !luhn(digits)) errors.number = 'Invalid card number.'
  const m = /^(0[1-9]|1[0-2])\/(\d{2})$/.exec(String(expiry || '').trim())
  if (!m) errors.expiry = 'Use the MM/YY format.'
  else {
    // a card is valid until the end of its expiry month
    const firstDayAfter = new Date(2000 + Number(m[2]), Number(m[1]), 1)
    if (firstDayAfter <= new Date(today)) errors.expiry = 'This card has expired.'
  }
  if (!/^\d{3,4}$/.test(String(cvc || ''))) errors.cvc = '3 or 4 digits.'
  return errors
}
