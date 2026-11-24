import { defineStore } from 'pinia'
import { collection, id, timestamp } from './data.js'

export const useUserStore = defineStore('users', () => {
  const data = collection('users')
  return {
    users: data.items,
    getById: data.getById,
    create(input) {
      return data.create({
        ...input,
        id: id('usr'),
        createdAt: timestamp(),
        role: input.role ?? 'customer',
        active: input.active ?? true,
        wishlist: input.wishlist ?? [],
      })
    },
    update: data.update,
    setActive: (userId, active) => data.update(userId, { active }),
  }
})
