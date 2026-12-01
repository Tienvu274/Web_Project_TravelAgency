import { computed } from 'vue'
import { defineStore } from 'pinia'
import { collection, id, timestamp } from './data.js'
import { useAuthStore } from './auth.js'
import { usePackageStore } from './packages.js'
import { cancellationInfo, nextReference } from '../utils/bookingRecords.js'

export const useBookingStore = defineStore('bookings', () => {
  const data = collection('bookings')
  const auth = useAuthStore()
  const packages = usePackageStore()
  return {
    bookings: data.items,
    myBookings: computed(() =>
      data.items.value.filter((booking) => booking.userId === auth.currentUser?.id),
    ),
    getById: data.getById,
    create(input) {
      return data.create({
        ...input,
        id: id('bkg'),
        reference: input.reference || nextReference(data.items.value),
        createdAt: timestamp(),
        status: input.status ?? 'pending',
        refund: input.refund ?? null,
        cancelledAt: input.cancelledAt ?? null,
      })
    },
    update: data.update,
    /** Customer cancellation (T23): refund computed by refundFor() and saved with the booking. */
    cancel(bookingId, now = new Date()) {
      const booking = data.getById(bookingId)
      if (!booking) throw new Error('Booking not found')
      const user = auth.currentUser
      if (!user || (booking.userId !== user.id && user.role !== 'admin'))
        throw new Error('You cannot cancel this booking')
      const info = cancellationInfo(booking, packages.getById(booking.packageId), now)
      if (!info.allowed) throw new Error(info.reason)
      const date = now.toISOString()
      return data.update(bookingId, {
        status: 'cancelled',
        cancelledAt: date,
        refund: { amount: info.amount, rate: info.rate, date },
      })
    },
    setStatus(bookingId, status) {
      if (!['pending', 'confirmed', 'cancelled', 'completed'].includes(status))
        throw new Error('Invalid booking status')
      return data.update(bookingId, { status })
    },
  }
})
