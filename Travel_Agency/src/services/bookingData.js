// TEMPORARY data access for the booking pages (T13).
// To be replaced by Tony's storage.js + Pinia stores (usePackageStore, useBookingStore, useAuthStore)
// once T03/T04 are merged. Same localStorage keys as docs/DATA_MODEL.md.

const read = (key, fallback) => {
  try { return JSON.parse(localStorage.getItem(key)) ?? fallback } catch { return fallback }
}
const write = (key, data) => localStorage.setItem(key, JSON.stringify(data))

const DEMO_PACKAGE = {
  id: 'pkg_001',
  title: 'Discover Lisbon',
  destination: 'Lisbon',
  country: 'Portugal',
  category: 'city',
  description: 'Five days between Alfama, Belém and the Atlantic coast.',
  images: [],
  durationDays: 5,
  pricePerAdult: 690,
  childDiscount: 0.3,
  departures: [
    { date: '2026-12-20', seats: 20 },
    { date: '2027-01-15', seats: 12 },
    { date: '2027-02-10', seats: 4 },
  ],
  options: [
    { id: 'opt_insurance', label: 'Travel insurance', price: 35, perPerson: true },
    { id: 'opt_transfer', label: 'Airport transfer', price: 50, perPerson: false },
    { id: 'opt_tour', label: 'Guided city tour', price: 25, perPerson: true },
  ],
  featured: true,
  active: true,
}

const DEMO_PROMOS = [
  { code: 'WINTER10', type: 'percent', value: 10, minTotal: 500, validUntil: '2027-01-31', active: true },
  { code: 'WELCOME50', type: 'fixed', value: 50, minTotal: 300, validUntil: '2027-12-31', active: true },
]

export function getPackage(id) {
  const list = read('ta_packages', [DEMO_PACKAGE])
  return list.find((p) => p.id === id && p.active !== false) || null
}
export const getBookings = () => read('ta_bookings', [])
export const getPromos = () => read('ta_promos', DEMO_PROMOS)

/** Saves a booking draft between steps (sessionStorage, survives a refresh). */
export const saveDraft = (packageId, draft) => sessionStorage.setItem('ta_draft_' + packageId, JSON.stringify(draft))
export const loadDraft = (packageId) => {
  try { return JSON.parse(sessionStorage.getItem('ta_draft_' + packageId)) } catch { return null }
}
export const clearDraft = (packageId) => sessionStorage.removeItem('ta_draft_' + packageId)

export { read, write }
