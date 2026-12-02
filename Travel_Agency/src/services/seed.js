import { load, save, STORAGE_KEYS } from './storage.js'
import { destinationPhoto } from '../utils/packageImages.js'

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
  const packages = destinations.map(
    ([destination, country, category, durationDays, pricePerAdult], i) => ({
      id: `pkg_00${i + 1}`,
      title: `Discover ${destination}`,
      destination,
      country,
      category,
      description: `Explore ${destination} with a curated ${durationDays}-day itinerary, local experiences and time to relax.`,
      images: [
        destinationPhoto(destination) ||
          `https://placehold.co/1200x800?text=${encodeURIComponent(destination)}`,
      ],
      durationDays,
      pricePerAdult,
      childDiscount: 0.3,
      departures: [
        { date: date(now, 45 + i * 3), seats: 20 },
        { date: date(now, 75 + i * 3), seats: 16 },
      ],
      options: [
        { id: 'opt_insurance', label: 'Travel insurance', price: 35, perPerson: true },
        { id: 'opt_transfer', label: 'Airport transfer', price: 50, perPerson: false },
      ],
      featured: i < 3,
      active: true,
      createdAt,
    }),
  )
  packages[0].departures.unshift({ date: date(now, -20), seats: 20 })

  const users = [
    {
      id: 'usr_001',
      role: 'admin',
      firstName: 'Demo',
      lastName: 'Admin',
      ...DEMO_ACCOUNTS.admin,
      password:
        'pbkdf2$120000$65f3c05380f9ecb568ebe853131f6f7d$40d2eb1e0fcba276050dc3703d4782c8219e72ac9c61c05cfde8dd9601cc152e',
      phone: '',
      wishlist: [],
      active: true,
      createdAt,
    },
    {
      id: 'usr_002',
      role: 'customer',
      firstName: 'Alice',
      lastName: 'Martin',
      ...DEMO_ACCOUNTS.customer,
      password:
        'pbkdf2$120000$9d9370effc9248e79200670edce7fb7b$fca627f33f310b7c0dd5a56abc0956271afd8509aa8f3b69bb37f13c1552ac8a',
      phone: '+33 6 00 00 00 00',
      wishlist: ['pkg_003'],
      active: true,
      createdAt,
    },
  ]
  const additionalUsers = [
    [
      'usr_003',
      'Emma',
      'Laurent',
      'emma@example.com',
      '+33 6 11 11 11 11',
      ['pkg_002', 'pkg_006'],
      true,
      'pbkdf2$120000$9bfdc0b675d37a582c88d0f800015092$7d0064f5ca9f5b99815900c30da7b1a7bc2a4299b89ed7be3ccc5ce3abb09425',
    ],
    [
      'usr_004',
      'Lucas',
      'Bernard',
      'lucas@example.com',
      '+33 6 22 22 22 22',
      ['pkg_003'],
      true,
      'pbkdf2$120000$83d7780587d0901c4c1348a722556ae0$7fae5b89b29e650683088334d2d3fb60e68cc132e6ad09caab0cc74a4733b676',
    ],
    [
      'usr_005',
      'Sofia',
      'Rossi',
      'sofia@example.com',
      '+39 320 111 2222',
      ['pkg_004', 'pkg_009'],
      true,
      'pbkdf2$120000$e290909a784c05ecef8567961c503ecf$bf3c5c9fa5f9e706e1363598b39cd4a5a91e0d17198a686a598ff3e56980ed87',
    ],
    [
      'usr_006',
      'Noah',
      'Dubois',
      'noah@example.com',
      '+33 6 44 44 44 44',
      ['pkg_005'],
      true,
      'pbkdf2$120000$d38a3849b33df7a9759ce20370813e43$65f567c9c8197b3417c44f5eb3501d6a738f88fb60c7b7b4a9edac7ca958ceab',
    ],
    [
      'usr_007',
      'Mia',
      'Nguyen',
      'mia@example.com',
      '+33 6 55 55 55 55',
      ['pkg_007'],
      false,
      'pbkdf2$120000$f7fd68aec4104233af0f271717cea186$5cd7561fa667b6b9135f756d8be3d8b92bc35b7909cac134635318f4379b4d67',
    ],
  ].map(([id, firstName, lastName, email, phone, wishlist, active, password]) => ({
    id,
    role: 'customer',
    firstName,
    lastName,
    email,
    phone,
    wishlist,
    active,
    password,
    createdAt: new Date(now.getTime() - 90 * day).toISOString(),
  }))
  users.push(...additionalUsers)
  const booking = (id, departureDate, status, timestamp) => ({
    id,
    reference: `TA-${new Date(timestamp).getUTCFullYear()}-${id === 'bkg_001' ? '0001' : '0002'}`,
    userId: 'usr_002',
    packageId: 'pkg_001',
    departureDate,
    travelers: { adults: 2, children: 1 },
    travelerNames: ['Alice Martin', 'Bob Martin', 'Leo Martin'],
    optionIds: ['opt_insurance'],
    promoCode: null,
    price: { base: 1863, options: 105, discount: 0, total: 1968 },
    status,
    payment: { method: 'card', last4: '4242', paidAt: timestamp },
    refund: null,
    createdAt: timestamp,
    cancelledAt: null,
  })
  // Prepared booking fixtures: prices are snapshots, not a pricing service.
  const additionalBookings = [
    [
      'bkg_003',
      'usr_003',
      'pkg_002',
      -32,
      -60,
      'completed',
      { adults: 2, children: 0 },
      ['Emma Laurent', 'Paul Laurent'],
      ['opt_insurance', 'opt_transfer'],
      'WINTER10',
      { base: 2580, options: 120, discount: 270, total: 2430 },
    ],
    [
      'bkg_004',
      'usr_004',
      'pkg_003',
      -25,
      -50,
      'completed',
      { adults: 1, children: 1 },
      ['Lucas Bernard', 'Hugo Bernard'],
      ['opt_insurance'],
      'WELCOME50',
      { base: 1513, options: 70, discount: 50, total: 1533 },
    ],
    [
      'bkg_005',
      'usr_005',
      'pkg_004',
      -22,
      -50,
      'completed',
      { adults: 2, children: 1 },
      ['Sofia Rossi', 'Marco Rossi', 'Luca Rossi'],
      ['opt_transfer'],
      'GROUP100',
      { base: 2673, options: 50, discount: 100, total: 2623 },
    ],
    [
      'bkg_006',
      'usr_006',
      'pkg_005',
      -30,
      -65,
      'completed',
      { adults: 1, children: 0 },
      ['Noah Dubois'],
      ['opt_insurance'],
      'SUMMER15',
      { base: 1890, options: 35, discount: 288.75, total: 1636.25 },
    ],
    [
      'bkg_007',
      'usr_007',
      'pkg_007',
      63,
      -5,
      'cancelled',
      { adults: 2, children: 0 },
      ['Mia Nguyen', 'An Nguyen'],
      ['opt_transfer'],
      null,
      { base: 2380, options: 50, discount: 0, total: 2430 },
    ],
  ].map(
    ([
      id,
      userId,
      packageId,
      departureOffset,
      createdOffset,
      status,
      travelers,
      travelerNames,
      optionIds,
      promoCode,
      price,
    ]) => {
      const departureDate = date(now, departureOffset)
      const pkg = packages.find((item) => item.id === packageId)
      if (!pkg.departures.some((item) => item.date === departureDate)) {
        pkg.departures.unshift({ date: departureDate, seats: 20 })
      }
      const bookedAt = new Date(now.getTime() + createdOffset * day).toISOString()
      const cancelledAt =
        status === 'cancelled' ? new Date(now.getTime() - 2 * day).toISOString() : null
      return {
        id,
        reference: `TA-${bookedAt.slice(0, 4)}-${id.slice(-3).padStart(4, '0')}`,
        userId,
        packageId,
        departureDate,
        travelers,
        travelerNames,
        optionIds,
        promoCode,
        price,
        status,
        payment: { method: 'card', last4: '4242', paidAt: bookedAt },
        refund: cancelledAt ? { amount: price.total, rate: 1, date: cancelledAt } : null,
        createdAt: bookedAt,
        cancelledAt,
      }
    },
  )
  const additionalReviews = [
    [
      'rev_002',
      'pkg_002',
      'usr_003',
      'bkg_003',
      5,
      'Beautiful beaches and a well-organized itinerary.',
      -23,
    ],
    [
      'rev_003',
      'pkg_003',
      'usr_004',
      'bkg_004',
      4,
      'Great mountain views and helpful local guides.',
      -18,
    ],
    [
      'rev_004',
      'pkg_004',
      'usr_005',
      'bkg_005',
      5,
      'The desert excursion was the highlight of our trip.',
      -14,
    ],
    [
      'rev_005',
      'pkg_005',
      'usr_006',
      'bkg_006',
      4,
      'A memorable cultural trip with excellent temple visits.',
      -20,
    ],
  ].map(([id, packageId, userId, bookingId, rating, comment, offset]) => ({
    id,
    packageId,
    userId,
    bookingId,
    rating,
    comment,
    createdAt: new Date(now.getTime() + offset * day).toISOString(),
  }))
  const additionalPromos = [
    ['EARLYBIRD5', 'percent', 5, 300, 90, true],
    ['FAMILY80', 'fixed', 80, 1200, 150, true],
    ['CITY20', 'fixed', 20, 400, 60, true],
    ['EXPIRED10', 'percent', 10, 500, -1, true],
    ['PAUSED25', 'percent', 25, 1000, 90, false],
  ].map(([code, type, value, minTotal, expiryOffset, active]) => ({
    code,
    type,
    value,
    minTotal,
    validUntil: date(now, expiryOffset),
    active,
  }))
  return {
    packages,
    users,
    bookings: [
      booking(
        'bkg_001',
        date(now, -20),
        'completed',
        new Date(now.getTime() - 40 * day).toISOString(),
      ),
      booking('bkg_002', date(now, 45), 'confirmed', createdAt),
      ...additionalBookings,
    ],
    reviews: [
      {
        id: 'rev_001',
        packageId: 'pkg_001',
        userId: 'usr_002',
        bookingId: 'bkg_001',
        rating: 4,
        comment: 'Great trip, especially the local food tour!',
        createdAt: new Date(now.getTime() - 14 * day).toISOString(),
      },
      ...additionalReviews,
    ],
    promos: [
      {
        code: 'WINTER10',
        type: 'percent',
        value: 10,
        minTotal: 500,
        validUntil: date(now, 120),
        active: true,
      },
      {
        code: 'WELCOME50',
        type: 'fixed',
        value: 50,
        minTotal: 800,
        validUntil: date(now, 180),
        active: true,
      },
      {
        code: 'SUMMER15',
        type: 'percent',
        value: 15,
        minTotal: 1000,
        validUntil: date(now, 240),
        active: true,
      },
      {
        code: 'GROUP100',
        type: 'fixed',
        value: 100,
        minTotal: 2000,
        validUntil: date(now, 180),
        active: true,
      },
      ...additionalPromos,
    ],
  }
}

let initialization
export function initializeData() {
  if (!initialization)
    initialization = seedMissing().catch((error) => {
      initialization = undefined
      throw error
    })
  return initialization
}

async function seedMissing() {
  const names = ['packages', 'users', 'bookings', 'reviews', 'promos']
  const existing = Object.fromEntries(names.map((name) => [name, load(STORAGE_KEYS[name])]))
  const missing = names.filter((name) => existing[name] === null)
  if (!missing.length) return
  const seed = await createSeedData()
  const fresh = missing.length === names.length
  for (const name of missing) save(STORAGE_KEYS[name], fresh ? seed[name] : [])
}
