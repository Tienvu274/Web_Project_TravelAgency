import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { createSeedData } from '../src/services/seed.js'
import {
  getPackage,
  getBookings,
  getPromos,
  loadDraft,
  saveDraft,
} from '../src/services/bookingData.js'
import { usePackageStore } from '../src/stores/packages.js'
import { seatsLeft, validateTravelers } from '../src/utils/validators.js'
import { toDay, daysBetween } from '../src/utils/pricing.js'

function memoryStorage() {
  const data = new Map()
  return {
    getItem: (key) => data.get(key) ?? null,
    setItem: (key, value) => data.set(key, String(value)),
    removeItem: (key) => data.delete(key),
  }
}

beforeEach(async () => {
  globalThis.localStorage = memoryStorage()
  globalThis.sessionStorage = memoryStorage()
  for (const [key, records] of Object.entries(await createSeedData())) {
    localStorage.setItem(`ta_${key}`, JSON.stringify(records))
  }
  setActivePinia(createPinia())
})

test('booking data uses shared package/promo stores and has no demo fallback', () => {
  assert.equal(getPackage('pkg_001').destination, 'Lisbon')
  assert.equal(getPackage('missing'), null)
  usePackageStore().remove('pkg_001')
  assert.equal(getPackage('pkg_001'), null)
  assert.equal(getPromos().length, 9)
  localStorage.setItem('ta_packages', '[]')
  setActivePinia(createPinia())
  assert.equal(getPackage('pkg_001'), null)
})

test('booking data reads new reservations before validating the next step', () => {
  const before = getBookings().length
  const records = getBookings()
  localStorage.setItem('ta_bookings', JSON.stringify([...records, { id: 'external-booking' }]))
  assert.equal(getBookings().length, before + 1)
})

test('partial or malformed drafts restore safe fields and bounded steps', () => {
  sessionStorage.setItem('ta_draft_pkg_001', '{broken')
  assert.equal(loadDraft('pkg_001'), null)
  saveDraft('pkg_001', { step: 99, draft: { adults: 2 } })
  const saved = loadDraft('pkg_001')
  assert.equal(saved.step, 2)
  assert.deepEqual(saved.draft.names, ['', ''])
  assert.deepEqual(saved.draft.optionIds, [])
  saveDraft('pkg_001', {
    step: -5,
    draft: { adults: 1000000, children: -1, names: null, optionIds: {} },
  })
  const invalid = loadDraft('pkg_001')
  assert.equal(invalid.step, 0)
  assert.equal(invalid.draft.adults, 1)
  assert.equal(invalid.draft.children, 0)
  assert.deepEqual(invalid.draft.names, [''])
})

test('seat counts handle absent children and reject departures outside the package', () => {
  const pkg = { id: 'p', departures: [{ date: '2030-01-10', seats: 3 }] }
  const bookings = [
    { packageId: 'p', departureDate: '2030-01-10', status: 'confirmed', travelers: { adults: 2 } },
  ]
  assert.equal(seatsLeft(pkg, '2030-01-10', bookings), 1)
  assert.ok(
    validateTravelers({ date: '2030-01-10', adults: 2, children: 0 }, pkg, bookings, '2030-01-01')
      .travelers,
  )
  assert.ok(
    validateTravelers({ date: '2030-01-11', adults: 1, children: 0 }, pkg, [], '2030-01-01').date,
  )
})

test('calendar strings retain the same day across timezones and year boundaries', () => {
  assert.equal(toDay('2026-12-20'), Date.UTC(2026, 11, 20))
  assert.equal(daysBetween('2026-12-31', '2027-01-01'), 1)
})
