import { reactive } from 'vue'
import { collection, id, timestamp } from './data.js'

let store
export function useUserStore() {
  if (store) return store
  const data = collection('users')
  store = reactive({
    users: data.items,
    getById: data.getById,
    create(input) {
      return data.create({ ...input, id: id('usr'), createdAt: timestamp(),
        role: input.role ?? 'customer', active: input.active ?? true, wishlist: input.wishlist ?? [] })
    },
    update: data.update,
    setActive: (userId, active) => data.update(userId, { active }),
  })
  return store
}
