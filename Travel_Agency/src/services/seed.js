import { load, save, STORAGE_KEYS } from './storage.js'

export const DEMO_ACCOUNTS = Object.freeze({
  admin: { email: 'admin@travelagency.demo', password: 'Admin123!' },
  customer: { email: 'alice@example.com', password: 'Travel123!' },
})

const day = 86400000
const date = (now, offset) => new Date(now.getTime() + offset * day).toISOString().slice(0, 10)

export async function createSeedData(now = new Date()) {
  const createdAt = now.toISOString()
  const destinations = [
    ['Lisbon', 'Portugal', 'city', 5, 690],
    ['Bali', 'Indonesia', 'beach', 8, 1290],
    ['Chamonix', 'France', 'mountain', 6, 890],
    ['Marrakech', 'Morocco', 'adventure', 7, 990],
    ['Kyoto', 'Japan', 'culture', 9, 1890],
    ['Paris', 'France', 'culture', 4, 790],
    ['Phuket', 'Thailand', 'beach', 7, 1190],
    ['Interlaken', 'Switzerland', 'mountain', 6, 1490],
    ['Cappadocia', 'Turkey', 'adventure', 5, 950],
  ]
  const packages = destinations.map(([destination, country, category, durationDays, pricePerAdult], i) => ({
    id: `pkg_00${i + 1}`, title: `Discover ${destination}`, destination, country, category,
    description: `Explore ${destination} with a curated ${durationDays}-day itinerary, local experiences and time to relax.`,
    images: [`https://placehold.co/1200x800?text=${encodeURIComponent(destination)}`],
    durationDays, pricePerAdult, childDiscount: 0.3,
    departures: [{ date: date(now, 45 + i * 3), seats: 20 }, { date: date(now, 75 + i * 3), seats: 16 }],
    options: [{ id: 'opt_insurance', label: 'Travel insurance', price: 35, perPerson: true },
    { id: 'opt_transfer', label: 'Airport transfer', price: 50, perPerson: false }],
    featured: i < 3, active: true, createdAt,
  }))
  packages[0].departures.unshift({ date: date(now, -20), seats: 20 })

  const users = [
    {
      id: 'usr_001', role: 'admin', firstName: 'Demo', lastName: 'Admin', ...DEMO_ACCOUNTS.admin,
      password: 'pbkdf2$120000$65f3c05380f9ecb568ebe853131f6f7d$40d2eb1e0fcba276050dc3703d4782c8219e72ac9c61c05cfde8dd9601cc152e', phone: '', wishlist: [], active: true, createdAt
    },
    {
      id: 'usr_002', role: 'customer', firstName: 'Alice', lastName: 'Martin', ...DEMO_ACCOUNTS.customer,
      password: 'pbkdf2$120000$9d9370effc9248e79200670edce7fb7b$fca627f33f310b7c0dd5a56abc0956271afd8509aa8f3b69bb37f13c1552ac8a', phone: '+33 6 00 00 00 00', wishlist: ['pkg_003'], active: true, createdAt
    },
  ]
  const booking = (id, departureDate, status, timestamp) => ({
    id, reference: `TA-${new Date(timestamp).getUTCFullYear()}-${id === 'bkg_001' ? '0001' : '0002'}`,
    userId: 'usr_002', packageId: 'pkg_001', departureDate,
    travelers: { adults: 2, children: 1 }, travelerNames: ['Alice Martin', 'Bob Martin', 'Leo Martin'],
    optionIds: ['opt_insurance'], promoCode: null,
    price: { base: 1863, options: 105, discount: 0, total: 1968 }, status,
    payment: { method: 'card', last4: '4242', paidAt: timestamp }, refund: null, createdAt: timestamp, cancelledAt: null,
  })
  return {
    packages, users,
    bookings: [booking('bkg_001', date(now, -20), 'completed', new Date(now.getTime() - 40 * day).toISOString()),
    booking('bkg_002', date(now, 45), 'confirmed', createdAt)],
    reviews: [{
      id: 'rev_001', packageId: 'pkg_001', userId: 'usr_002', bookingId: 'bkg_001',
      rating: 4, comment: 'Great trip, especially the local food tour!', createdAt: new Date(now.getTime() - 14 * day).toISOString()
    }],
    promos: [{ code: 'WINTER10', type: 'percent', value: 10, minTotal: 500, validUntil: date(now, 120), active: true },
    { code: 'WELCOME50', type: 'fixed', value: 50, minTotal: 800, validUntil: date(now, 180), active: true },
    { code: 'SUMMER15', type: 'percent', value: 15, minTotal: 1000, validUntil: date(now, 240), active: true },
    { code: 'GROUP100', type: 'fixed', value: 100, minTotal: 2000, validUntil: date(now, 180), active: true }]
  }
}

let initialization
export function initializeData() {
  if (!initialization) initialization = seedMissing().catch(error => { initialization = undefined; throw error })
  return initialization
}

async function seedMissing() {
  const names = ['packages', 'users', 'bookings', 'reviews', 'promos']
  const existing = Object.fromEntries(names.map(name => [name, load(STORAGE_KEYS[name])]))
  const missing = names.filter(name => existing[name] === null)
  if (!missing.length) return
  const seed = await createSeedData()
  const fresh = missing.length === names.length
  for (const name of missing) save(STORAGE_KEYS[name], fresh ? seed[name] : [])
}
