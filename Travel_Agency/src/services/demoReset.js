// "Reset demo data" button of the admin dashboard (T29).
import { createSeedData } from './seed.js'
import { save, STORAGE_KEYS } from './storage.js'

const COLLECTIONS = ['packages', 'users', 'bookings', 'reviews', 'promos']

/**
 * Overwrites the five collections with a fresh seed. The session is kept: the seeded admin
 * keeps the same id, so the administrator stays signed in after the page reload.
 */
export async function resetDemoData(now = new Date()) {
  const seed = await createSeedData(now)
  for (const name of COLLECTIONS) save(STORAGE_KEYS[name], seed[name])
  globalThis.localStorage.removeItem('ta_guest_wishlist')
  const drafts = globalThis.sessionStorage
  if (drafts)
    Object.keys(drafts)
      .filter((key) => key.startsWith('ta_draft_'))
      .forEach((key) => drafts.removeItem(key))
  return Object.fromEntries(COLLECTIONS.map((name) => [name, seed[name].length]))
}
