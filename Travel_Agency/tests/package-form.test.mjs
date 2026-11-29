// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import {
  emptyPackageForm,
  formFromPackage,
  isValidISODate,
  packageFromForm,
  validatePackageForm,
} from '../src/utils/packageForm.js'

const today = '2026-12-01'
const validForm = () => ({
  ...emptyPackageForm(),
  title: ' Discover Oslo ',
  destination: 'Oslo',
  country: 'Norway',
  category: 'city',
  description: 'Fjords and museums.',
  durationDays: 4,
  pricePerAdult: 850,
  departures: [{ date: '2027-01-15', seats: 12 }],
})

test('a complete form is valid', () => {
  assert.equal(validatePackageForm(validForm(), { today }).valid, true)
})

test('an empty form reports every required field', () => {
  const { fields, valid } = validatePackageForm(emptyPackageForm(), { today })
  assert.equal(valid, false)
  for (const key of [
    'title',
    'destination',
    'country',
    'description',
    'category',
    'pricePerAdult',
    'durationDays',
  ])
    assert.ok(fields[key], `missing error for ${key}`)
  assert.equal(fields.image, undefined, 'image is optional')
})

test('whitespace-only strings are treated as empty', () => {
  const { fields } = validatePackageForm({ ...validForm(), title: '   ' }, { today })
  assert.match(fields.title, /required/)
})

test('price must be > 0', () => {
  for (const pricePerAdult of [0, -5, 'abc'])
    assert.ok(
      validatePackageForm({ ...validForm(), pricePerAdult }, { today }).fields.pricePerAdult,
    )
  assert.equal(
    validatePackageForm({ ...validForm(), pricePerAdult: 0.5 }, { today }).fields.pricePerAdult,
    undefined,
  )
})

test('duration must be a whole number > 0', () => {
  for (const durationDays of [0, -1, 2.5, 'x', 400])
    assert.ok(validatePackageForm({ ...validForm(), durationDays }, { today }).fields.durationDays)
})

test('child discount must be between 0 and 100', () => {
  for (const childDiscountPercent of [-1, 101, ''])
    assert.ok(
      validatePackageForm({ ...validForm(), childDiscountPercent }, { today }).fields
        .childDiscountPercent,
    )
})

test('image must be an http(s) URL when present', () => {
  assert.ok(
    validatePackageForm({ ...validForm(), image: 'javascript:alert(1)' }, { today }).fields.image,
  )
  assert.ok(validatePackageForm({ ...validForm(), image: 'not a url' }, { today }).fields.image)
  assert.equal(
    validatePackageForm({ ...validForm(), image: 'https://x.test/a.jpg' }, { today }).fields.image,
    undefined,
  )
})

test('isValidISODate rejects impossible dates', () => {
  assert.equal(isValidISODate('2027-02-29'), false)
  assert.equal(isValidISODate('2028-02-29'), true)
  assert.equal(isValidISODate('2027-1-5'), false)
})

test('departures: seats >= 0 integer, no duplicates, new dates not in the past', () => {
  const form = {
    ...validForm(),
    departures: [
      { date: '2027-01-15', seats: -1 },
      { date: '2027-01-15', seats: 3 },
      { date: '2026-11-01', seats: 0 },
      { date: '', seats: 1.5 },
    ],
  }
  const { departures, valid } = validatePackageForm(form, { today })
  assert.equal(valid, false)
  assert.ok(departures[0].seats)
  assert.match(departures[1].date, /already/)
  assert.match(departures[2].date, /today or later/)
  assert.equal(departures[2].seats, undefined, '0 seats is allowed')
  assert.ok(departures[3].date && departures[3].seats)
})

test('editing keeps existing past departures valid', () => {
  const form = { ...validForm(), departures: [{ date: '2026-11-01', seats: 20 }] }
  const r = validatePackageForm(form, { today, packageId: 'p1', originalDates: ['2026-11-01'] })
  assert.equal(r.valid, true)
})

test('cannot lower seats below booked travelers', () => {
  const bookings = [
    { packageId: 'p1', departureDate: '2027-01-15', status: 'confirmed', travelers: { adults: 5 } },
    { packageId: 'p1', departureDate: '2027-01-15', status: 'cancelled', travelers: { adults: 9 } },
  ]
  const form = { ...validForm(), departures: [{ date: '2027-01-15', seats: 4 }] }
  const ctx = { today, packageId: 'p1', originalDates: ['2027-01-15'], bookings }
  assert.match(validatePackageForm(form, ctx).departures[0].seats, /5 seats/)
  form.departures[0].seats = 5
  assert.equal(validatePackageForm(form, ctx).valid, true)
})

test('cannot remove an upcoming departure that has active bookings', () => {
  const bookings = [
    { packageId: 'p1', departureDate: '2027-02-01', status: 'pending', travelers: { adults: 1 } },
    { packageId: 'p1', departureDate: '2027-03-01', status: 'cancelled', travelers: { adults: 1 } },
  ]
  const ctx = {
    today,
    packageId: 'p1',
    originalDates: ['2027-01-15', '2027-02-01', '2027-03-01'],
    bookings,
  }
  const r = validatePackageForm(validForm(), ctx)
  assert.equal(r.valid, false)
  assert.equal(r.departuresGeneral.length, 1)
  assert.match(r.departuresGeneral[0], /2027-02-01/)
})

test('formFromPackage / packageFromForm round-trip keeps options and extra images', () => {
  const pkg = {
    id: 'pkg_001',
    title: 'Discover Lisbon',
    destination: 'Lisbon',
    country: 'Portugal',
    category: 'city',
    description: 'd',
    images: ['https://a/1.jpg', 'https://a/2.jpg'],
    durationDays: 5,
    pricePerAdult: 690,
    childDiscount: 0.3,
    departures: [
      { date: '2027-02-01', seats: 16 },
      { date: '2027-01-01', seats: 20 },
    ],
    options: [{ id: 'opt_insurance', label: 'Travel insurance', price: 35, perPerson: true }],
    featured: true,
    active: true,
  }
  const form = formFromPackage(pkg)
  assert.equal(form.childDiscountPercent, 30)
  assert.equal(form.image, 'https://a/1.jpg')
  const out = packageFromForm(form, pkg)
  assert.equal(out.childDiscount, 0.3)
  assert.deepEqual(out.images, pkg.images)
  assert.deepEqual(out.options, pkg.options)
  assert.deepEqual(
    out.departures.map((d) => d.date),
    ['2027-01-01', '2027-02-01'],
  )
})

test('packageFromForm trims strings and converts numbers', () => {
  const out = packageFromForm({ ...validForm(), pricePerAdult: '850', durationDays: '4' })
  assert.equal(out.title, 'Discover Oslo')
  assert.equal(out.pricePerAdult, 850)
  assert.equal(out.durationDays, 4)
  assert.deepEqual(out.options, [])
  assert.deepEqual(out.images, [])
})

test('formFromPackage tolerates broken records', () => {
  const form = formFromPackage({ id: 'x', departures: [null, { date: 3 }], category: 'space' })
  assert.equal(form.category, '')
  assert.equal(form.departures.length, 1)
  assert.equal(form.departures[0].date, '')
})
