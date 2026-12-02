import test from 'node:test'
import assert from 'node:assert/strict'
import { filterPackages, paginate } from '../src/utils/packageFilters.js'
const trips = [
  { title: 'Paris', country: 'France', category: 'city', pricePerAdult: 800, durationDays: 4 },
  { title: 'Nice', country: 'France', category: 'beach', pricePerAdult: 500, durationDays: 7 },
  { title: 'Rome', country: 'Italy', category: 'city', pricePerAdult: 600, durationDays: 5 },
]
test('combined filters and sorting', () => {
  assert.deepEqual(
    filterPackages(trips, { q: 'France', maxPrice: '900', sort: 'price' }).map((p) => p.title),
    ['Nice', 'Paris'],
  )
  assert.equal(filterPackages(trips, { category: 'city', maxDays: '4' }).length, 1)
})
test('pagination clamps page', () => {
  assert.equal(paginate(trips, 99, 2).page, 2)
  assert.equal(paginate([], 1).pages, 1)
})

test('unknown sort keys are ignored', () => {
  assert.deepEqual(filterPackages(trips, { sort: 'constructor' }), trips)
  assert.deepEqual(filterPackages(trips, { sort: '__proto__' }), trips)
})
