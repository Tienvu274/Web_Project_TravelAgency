import { defineStore } from 'pinia'
import { collection, id, timestamp } from './data.js'

export const useReviewStore = defineStore('reviews', () => {
  const data = collection('reviews')
  return {
    reviews: data.items,
    getById: data.getById,
    forPackage: (packageId) => data.items.value.filter((review) => review.packageId === packageId),
    create: (input) => data.create({ ...input, id: id('rev'), createdAt: timestamp() }),
    update: data.update,
  }
})
