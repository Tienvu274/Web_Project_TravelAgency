// Run with: node --test tests/*.test.mjs
import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buildUserRows, filterUsers, userActionBlocker } from '../src/utils/adminUsers.js'

const users = [
  {
    id: 'a1',
    role: 'admin',
    firstName: 'Ada',
    lastName: 'Admin',
    email: 'admin@x.io',
    active: true,
  },
  {
    id: 'u1',
    role: 'customer',
    firstName: 'Alice',
    lastName: 'Martin',
    email: 'alice@x.io',
    phone: '0601',
    active: true,
  },
  {
    id: 'u2',
    role: 'customer',
    firstName: 'Émile',
    lastName: 'Zola',
    email: 'emile@x.io',
    active: false,
  },
]
const bookings = [
  { id: 'b1', userId: 'u1', status: 'confirmed', price: { total: 1000 } },
  { id: 'b2', userId: 'u1', status: 'cancelled', price: { total: 500 } },
  { id: 'b3', userId: 'ghost', status: 'confirmed', price: { total: 99 } },
]

test('buildUserRows counts bookings and money spent (cancelled excluded)', () => {
  const rows = buildUserRows(users, bookings)
  const alice = rows.find((r) => r.id === 'u1')
  assert.equal(alice.name, 'Alice Martin')
  assert.equal(alice.bookings, 2)
  assert.equal(alice.spent, 1000)
  assert.equal(rows.find((r) => r.id === 'u2').active, false)
})

test('buildUserRows ignores broken records', () => {
  assert.equal(buildUserRows([null, {}, 'x', ...users], []).length, 3)
})

test('filterUsers by text (accents ignored), role and account state', () => {
  const rows = buildUserRows(users, bookings)
  assert.deepEqual(
    filterUsers(rows, { query: 'emile' }).map((r) => r.id),
    ['u2'],
  )
  assert.deepEqual(
    filterUsers(rows, { role: 'admin' }).map((r) => r.id),
    ['a1'],
  )
  assert.deepEqual(
    filterUsers(rows, { state: 'inactive' }).map((r) => r.id),
    ['u2'],
  )
  assert.deepEqual(
    filterUsers(rows, { state: 'active', role: 'customer' }).map((r) => r.id),
    ['u1'],
  )
})

test('an admin cannot deactivate or demote himself', () => {
  assert.match(userActionBlocker(users[0], 'deactivate', 'a1', users), /own account/)
  assert.match(userActionBlocker(users[0], 'demote', 'a1', users), /own admin role/)
})

test('the last active administrator is protected', () => {
  assert.match(userActionBlocker(users[0], 'deactivate', 'other', users), /At least one/)
  const twoAdmins = [...users, { id: 'a2', role: 'admin', active: true }]
  assert.equal(userActionBlocker(twoAdmins[0], 'deactivate', 'a2', twoAdmins), '')
})

test('customers can be deactivated, reactivated and promoted', () => {
  assert.equal(userActionBlocker(users[1], 'deactivate', 'a1', users), '')
  assert.equal(userActionBlocker(users[2], 'activate', 'a1', users), '')
  assert.equal(userActionBlocker(users[1], 'promote', 'a1', users), '')
  assert.equal(userActionBlocker(null, 'promote', 'a1', users), 'User not found.')
})
