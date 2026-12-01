// Pricing rules (T13 / T05 - Simo). See docs/DATA_MODEL.md "Business rules".

export const round2 = (n) => Math.round((Number(n) + Number.EPSILON) * 100) / 100

/**
 * Price of a booking.
 * @param {object} pkg        Package ({ pricePerAdult, childDiscount, options[] })
 * @param {object} travelers  { adults, children }
 * @param {string[]} optionIds ids of the chosen options
 * @param {object|null} promo  a valid PromoCode or null
 * @returns {{ base:number, options:number, discount:number, total:number }}
 */
export function computePrice(pkg, travelers, optionIds = [], promo = null) {
  if (!pkg) return { base: 0, options: 0, discount: 0, total: 0 }
  const adults = Number(travelers?.adults) || 0
  const children = Number(travelers?.children) || 0
  const people = adults + children
  const childRate = 1 - (Number(pkg.childDiscount) || 0)

  const base = adults * pkg.pricePerAdult + children * pkg.pricePerAdult * childRate

  const options = (pkg.options || [])
    .filter((o) => optionIds.includes(o.id))
    .reduce((sum, o) => sum + (o.perPerson ? o.price * people : o.price), 0)

  const subtotal = base + options
  let discount = 0
  if (promo) {
    discount = promo.type === 'percent' ? (subtotal * promo.value) / 100 : promo.value
    discount = Math.min(discount, subtotal) // never negative
  }

  return {
    base: round2(base),
    options: round2(options),
    discount: round2(discount),
    total: round2(Math.max(0, subtotal - discount)),
  }
}

/**
 * Checks a promo code typed by the customer.
 * @param {string} code
 * @param {number} total     amount before discount (base + options)
 * @param {object[]} promos  list of PromoCode (ta_promos)
 * @param {Date|string} today
 * @returns {{ ok:boolean, promo:object|null, error:string|null }}
 */
export function validatePromo(code, total, promos = [], today = new Date()) {
  const wanted = String(code || '')
    .trim()
    .toUpperCase()
  if (!wanted) return { ok: false, promo: null, error: 'Please enter a promo code.' }

  const promo = promos.find((p) => String(p?.code ?? '').toUpperCase() === wanted)
  if (!promo || promo.active === false)
    return { ok: false, promo: null, error: 'Unknown promo code.' }

  const day = toDay(today)
  if (promo.validUntil && toDay(promo.validUntil) < day)
    return { ok: false, promo: null, error: 'This promo code has expired.' }

  if (promo.minTotal && total < promo.minTotal)
    return { ok: false, promo: null, error: `Minimum amount for this code: ${promo.minTotal} €.` }

  return { ok: true, promo, error: null }
}

/**
 * Refund when a customer cancels.
 * > 30 days before departure: 100 %, 7 to 30 days: 50 %, < 7 days: 0 %.
 * @returns {{ rate:number, amount:number }}
 */
export function refundFor(booking, pkg, today = new Date()) {
  const days = daysBetween(today, booking.departureDate)
  let rate = 0
  if (days > 30) rate = 1
  else if (days >= 7) rate = 0.5
  return { rate, amount: round2((booking.price?.total || 0) * rate) }
}

// ---------- date helpers ----------
export function toDay(d) {
  if (typeof d === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(d)) {
    const [year, month, day] = d.split('-').map(Number)
    return Date.UTC(year, month - 1, day)
  }
  const date = d instanceof Date ? d : new Date(d)
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())
}

export function daysBetween(from, to) {
  return Math.round((toDay(to) - toDay(from)) / 86400000)
}

export const formatEuro = (n) =>
  new Intl.NumberFormat('en-GB', { style: 'currency', currency: 'EUR' }).format(n || 0)

/** Short description of a promo code: "−10 %" or "−€50.00". */
export function promoLabel(promo) {
  if (!promo) return ''
  return promo.type === 'percent' ? `−${promo.value} %` : `−${formatEuro(promo.value)}`
}
