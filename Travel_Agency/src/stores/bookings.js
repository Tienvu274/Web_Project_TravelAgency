import { computed, reactive } from 'vue'
import { collection, id, timestamp } from './data.js'
import { useAuthStore } from './auth.js'

let store
export function useBookingStore() {
  if (store) return store
  const data = collection('bookings')
  store = reactive({
    bookings: data.items,
    myBookings: computed(() => data.items.value.filter(booking => booking.userId === useAuthStore().currentUser?.id)),
    getById: data.getById,
    create(input) {
      return data.create({ ...input, id: id('bkg'), createdAt: timestamp(),
        status: input.status ?? 'pending', refund: input.refund ?? null, cancelledAt: input.cancelledAt ?? null })
    },
    update: data.update,
    cancel() {
      throw new Error('Booking cancellation is not implemented yet')
    },
    setStatus(bookingId, status) {
      if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status)) throw new Error('Invalid booking status')
      return data.update(bookingId, { status })
    },
  })
  return store
}
