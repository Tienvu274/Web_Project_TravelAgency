import { reactive } from 'vue'
import { collection, id, timestamp } from './data.js'

let store
export function useReviewStore() {
  if (store) return store
  const data = collection('reviews')
  store = reactive({
    reviews: data.items,
    getById: data.getById,
    forPackage: packageId => data.items.value.filter(review => review.packageId === packageId),
    create: input => data.create({ ...input, id: id('rev'), createdAt: timestamp() }),
    update: data.update,
  })
  return store
}
