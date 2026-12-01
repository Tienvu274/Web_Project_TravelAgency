// T27: printable invoice lines, promo labels, profile and password change.
import { beforeEach, test } from 'node:test'
import assert from 'node:assert/strict'
import { createPinia, setActivePinia } from 'pinia'
import { createSeedData } from '../src/services/seed.js'
import { changePassword, updateProfile } from '../src/services/profile.js'
import { useAuthStore } from '../src/stores/auth.js'
import { useBookingStore } from '../src/stores/bookings.js'
import { usePackageStore } from '../src/stores/packages.js'
import { useUserStore } from '../src/stores/users.js'
import { invoiceLines } from '../src/utils/bookingRecords.js'
import { promoLabel, validatePromo } from '../src/utils/pricing.js'
import { validatePasswordChange, validatePhone, validateProfile } from '../src/utils/validators.js'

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
  for (const [key, records] of Object.entries(await createSeedData())) {
    localStorage.setItem(`ta_${key}`, JSON.stringify(records))
  }
  setActivePinia(createPinia())
})

const winter10 = { code: 'WINTER10', type: 'percent', value: 10, minTotal: 500, active: true }
const amounts = (lines) => lines.map((line) => [line.quantity, line.unit, line.amount])

test('invoice lines detail adults, children and options when they match the frozen price', () => {
  const booking = useBookingStore().getById('bkg_001')
  const pkg = usePackageStore().getById('pkg_001')
  const lines = invoiceLines(booking, pkg)
  assert.deepEqual(amounts(lines), [
    [2, 690, 1380],
    [1, 483, 483],
    [3, 35, 105],
  ])
  assert.match(lines[0].label, /^Discover Lisbon – adult \(\d{2} \w{3} \d{4}\)$/)
  assert.equal(lines[2].label, 'Travel insurance')
})

test('the promo discount is the last line, with its description', () => {
  const pkg = usePackageStore().getById('pkg_001')
  const booking = {
    ...useBookingStore().getById('bkg_001'),
    promoCode: 'WINTER10',
    price: { base: 1863, options: 105, discount: 196.8, total: 1771.2 },
  }
  const last = invoiceLines(booking, pkg, winter10).at(-1)
  assert.deepEqual(last, {
    label: 'Promo code WINTER10 (−10 %)',
    quantity: null,
    unit: null,
    amount: -196.8,
  })
  assert.equal(invoiceLines(booking, pkg).at(-1).label, 'Promo code WINTER10')
})

test('invoice falls back to the frozen amounts if the package changed or was deleted', () => {
  const booking = useBookingStore().getById('bkg_001')
  const pkg = usePackageStore().getById('pkg_001')
  const changed = { ...pkg, pricePerAdult: 999 }
  assert.deepEqual(amounts(invoiceLines(booking, changed)), [
    [1, 1863, 1863],
    [1, 105, 105],
  ])
  assert.match(invoiceLines(booking, changed)[0].label, /2 adults, 1 child/)
  const withoutOption = { ...pkg, options: [] }
  assert.equal(invoiceLines(booking, withoutOption).length, 2)
  const deleted = invoiceLines(booking, null)
  assert.match(deleted[0].label, /^Trip – /)
  assert.equal(deleted[0].amount, 1863)
})

test('promo labels and malformed promo records', () => {
  assert.equal(promoLabel(winter10), '−10 %')
  assert.equal(promoLabel({ code: 'WELCOME50', type: 'fixed', value: 50 }), '−€50.00')
  assert.equal(promoLabel(null), '')
  const promos = [{ type: 'percent' }, null, winter10]
  assert.equal(validatePromo('winter10', 600, promos, new Date('2026-12-01')).ok, true)
})

test('profile validators', () => {
  assert.equal(validatePhone(''), true)
  assert.equal(validatePhone('+33 6 12 34 56 78'), true)
  assert.equal(validatePhone('(01) 23-45.67'), true)
  assert.equal(validatePhone('06 00'), false)
  assert.equal(validatePhone('call me'), false)
  const form = { firstName: 'Alice', lastName: 'Martin', email: 'alice@example.com', phone: '' }
  assert.deepEqual(validateProfile(form), {})
  assert.deepEqual(Object.keys(validateProfile({ ...form, firstName: ' ', email: 'x@y' })), [
    'firstName',
    'email',
  ])
  assert.deepEqual(
    validatePasswordChange({ current: 'a', next: 'long enough', confirm: 'long enough' }),
    {},
  )
  assert.deepEqual(validatePasswordChange({ current: '', next: 'short', confirm: 'other' }), {
    current: 'Enter your current password.',
    next: 'At least 8 characters.',
    confirm: 'Passwords do not match.',
  })
  assert.ok(
    validatePasswordChange({ current: 'Travel123!', next: 'Travel123!', confirm: 'Travel123!' })
      .next,
  )
})

test('updateProfile saves trimmed values and a lower-case email', () => {
  const result = updateProfile('usr_002', {
    firstName: '  Alicia ',
    lastName: 'Martin',
    email: ' Alicia.Martin@Example.com ',
    phone: '+33 6 99 99 99 99',
  })
  assert.deepEqual(result, { ok: true, errors: {} })
  const user = useUserStore().getById('usr_002')
  assert.equal(user.firstName, 'Alicia')
  assert.equal(user.email, 'alicia.martin@example.com')
  assert.equal(user.phone, '+33 6 99 99 99 99')
  assert.equal(JSON.parse(localStorage.getItem('ta_users'))[1].firstName, 'Alicia')
})

test('updateProfile refuses an email used by another account and invalid fields', () => {
  const base = { firstName: 'Alice', lastName: 'Martin', phone: '' }
  assert.deepEqual(updateProfile('usr_002', { ...base, email: 'EMMA@example.com' }).errors, {
    email: 'This email is already used by another account.',
  })
  assert.equal(updateProfile('usr_002', { ...base, email: 'alice@example.com' }).ok, true)
  assert.equal(
    updateProfile('usr_002', { ...base, email: 'a@b.co', phone: '12' }).errors.phone,
    'Invalid phone number.',
  )
  assert.equal(useUserStore().getById('usr_002').email, 'alice@example.com')
  assert.throws(() => updateProfile('missing', { ...base, email: 'x@y.fr' }), /Account not found/)
})

test('changePassword checks the current password and stores a new hash', async () => {
  const wrong = await changePassword('usr_002', {
    current: 'nope',
    next: 'NewPass123!',
    confirm: 'NewPass123!',
  })
  assert.deepEqual(wrong.errors, { current: 'Current password is incorrect.' })
  const ok = await changePassword('usr_002', {
    current: 'Travel123!',
    next: 'NewPass123!',
    confirm: 'NewPass123!',
  })
  assert.equal(ok.ok, true)
  const stored = useUserStore().getById('usr_002').password
  assert.match(stored, /^pbkdf2\$/)
  assert.ok(!stored.includes('NewPass123!'))
  const auth = useAuthStore()
  await assert.rejects(auth.login('alice@example.com', 'Travel123!'), /Incorrect password/)
  assert.equal((await auth.login('alice@example.com', 'NewPass123!')).id, 'usr_002')
})
