<template>
  <main class="page-container">
    <BaseCard v-if="!booking" title="Booking not found">
      <p class="ui-muted">This booking does not exist or does not belong to your account.</p>
      <RouterLink :to="{ name: 'my-bookings' }">See my bookings</RouterLink>
    </BaseCard>

    <BaseCard v-else class="confirmation">
      <div class="check" aria-hidden="true">✓</div>
      <div class="page-intro"><h1>Your trip is booked!</h1></div>
      <p class="ui-muted">A summary has been saved in “My bookings”.</p>
      <p class="reference">
        <span class="ui-muted">Reference</span> <strong>{{ booking.reference }}</strong>
      </p>

      <table class="facts">
        <tbody>
          <tr>
            <th scope="row">Package</th>
            <td>
              <strong>{{ pkg ? pkg.title : booking.packageId }}</strong>
            </td>
          </tr>
          <tr>
            <th scope="row">Departure</th>
            <td>
              {{ formatDay(booking.departureDate) }}
              <template v-if="pkg"> · {{ pkg.durationDays }} days</template>
            </td>
          </tr>
          <tr>
            <th scope="row">Travelers</th>
            <td>{{ travelersLabel(booking.travelers) }}</td>
          </tr>
          <tr>
            <th scope="row">Paid</th>
            <td>
              <strong>{{ euro(booking.price?.total) }}</strong>
              <template v-if="booking.payment?.last4">
                · card •••• {{ booking.payment.last4 }}</template
              >
            </td>
          </tr>
          <tr>
            <th scope="row">Status</th>
            <td><BaseBadge :status="booking.status" /></td>
          </tr>
        </tbody>
      </table>

      <BookingPrice :booking="booking" class="price" />

      <div class="ui-actions buttons">
        <RouterLink
          class="link-button"
          :to="{ name: 'booking-invoice', params: { id: booking.id } }"
          >Print the invoice</RouterLink
        >
        <RouterLink class="link-button" :to="{ name: 'booking-detail', params: { id: booking.id } }"
          >Booking details</RouterLink
        >
        <RouterLink class="link-button primary" :to="{ name: 'my-bookings' }"
          >See my bookings</RouterLink
        >
      </div>
    </BaseCard>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import BaseBadge from '../components/BaseBadge.vue'
import BaseCard from '../components/BaseCard.vue'
import BookingPrice from '../components/booking/BookingPrice.vue'
import { useAuthStore } from '../stores/auth.js'
import { useBookingStore } from '../stores/bookings.js'
import { usePackageStore } from '../stores/packages.js'
import { formatEuro } from '../utils/pricing.js'
import { formatDay, travelersLabel } from '../utils/bookingRecords.js'

export default {
  name: 'BookingConfirmationView',
  components: { BaseBadge, BaseCard, BookingPrice },
  props: {
    id: { type: String, required: true },
  },
  computed: {
    ...mapStores(useAuthStore, useBookingStore, usePackageStore),
    booking() {
      const booking = this.bookingsStore.getById(this.id)
      const user = this.authStore.currentUser
      if (!booking || !user) return null
      return booking.userId === user.id || user.role === 'admin' ? booking : null
    },
    pkg() {
      return this.booking ? this.packagesStore.getById(this.booking.packageId) : null
    },
  },
  methods: { euro: formatEuro, formatDay, travelersLabel },
}
</script>

<style scoped>
.confirmation {
  max-width: 640px;
  margin: 0 auto;
  text-align: center;
}
.check {
  width: 56px;
  height: 56px;
  margin: 0 auto 12px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--ok);
  color: var(--surface);
  font-size: 28px;
  font-weight: 700;
}
.reference strong {
  display: inline-block;
  margin-left: 6px;
  padding: 4px 12px;
  border: 1px dashed var(--primary);
  border-radius: 8px;
  font-size: 18px;
  font-variant-numeric: tabular-nums;
  letter-spacing: 0.04em;
}
.facts,
.price {
  max-width: 460px;
  margin: 20px auto 0;
  text-align: left;
}
.facts {
  width: 100%;
  border-collapse: collapse;
}
.facts th,
.facts td {
  padding: 8px 6px;
  border-bottom: 1px solid var(--border);
  vertical-align: top;
}
.facts th {
  width: 120px;
  color: var(--muted);
  font-weight: 600;
}
.buttons {
  justify-content: center;
  margin-top: 24px;
}
.link-button {
  display: inline-flex;
  padding: 10px 18px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
  font-weight: 600;
}
.link-button.primary {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}
.link-button:hover {
  text-decoration: none;
  border-color: var(--primary);
}
</style>
