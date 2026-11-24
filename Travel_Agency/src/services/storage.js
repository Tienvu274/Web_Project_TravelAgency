export const STORAGE_KEYS = Object.freeze({
  packages: 'ta_packages',
  bookings: 'ta_bookings',
  users: 'ta_users',
  reviews: 'ta_reviews',
  promos: 'ta_promos',
  session: 'ta_session',
})

function checkKey(key) {
  if (!Object.values(STORAGE_KEYS).includes(key)) throw new Error(`Unknown storage key: ${key}`)
}

export function load(key) {
  checkKey(key)
  const raw = globalThis.localStorage.getItem(key)
  if (raw === null) return null
  let data
  try {
    data = JSON.parse(raw)
  } catch {
    throw new Error(`Invalid JSON in ${key}`)
  }
  const valid =
    key === STORAGE_KEYS.session
      ? data && typeof data.userId === 'string' && data.userId.length > 0
      : Array.isArray(data)
  if (!valid) throw new Error(`Invalid data in ${key}`)
  return data
}

export function save(key, data) {
  checkKey(key)
  if (key === STORAGE_KEYS.session) {
    if (!data || typeof data.userId !== 'string' || !data.userId) throw new Error('Invalid session')
  } else if (!Array.isArray(data)) throw new Error(`${key} must contain an array`)
  globalThis.localStorage.setItem(key, JSON.stringify(data))
}

export function remove(key) {
  checkKey(key)
  globalThis.localStorage.removeItem(key)
}
