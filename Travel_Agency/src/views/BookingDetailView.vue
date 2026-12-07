<template>
  <main class="page-container">
    <RouterLink class="back" :to="{ name: 'my-bookings' }">
      <AppIcon name="back" :size="16" /> My bookings
    </RouterLink>

    <BaseCard v-if="!booking" title="Booking not found">
      <p class="ui-muted">This booking does not exist or does not belong to your account.</p>
    </BaseCard>

    <template v-else>
      <div class="page-intro">
        <h1>
          {{ booking.reference }} · {{ pkg ? pkg.title : 'Package no longer available' }}
          <BaseBadge :status="status" class="badge" />
        </h1>
      </div>
      <p class="ui-muted">
        Booked on {{ formatTimestamp(booking.createdAt) }}
        <template v-if="cancellation.allowed">
          · departure in {{ cancellation.days }} day{{ cancellation.days === 1 ? '' : 's' }}
        </template>
      </p>

      <div class="layout">
        <BaseCard title="Trip">
          <table class="facts">
            <tbody>
              <tr>
                <th scope="row">Departure</th>
                <td>
                  {{ formatDay(booking.departureDate) }}
                  <template v-if="returnDate"> → {{ formatDay(returnDate) }}</template>
                  <template v-if="pkg"> ({{ pkg.durationDays }} days)</template>
                </td>
              </tr>
              <tr>
                <th scope="row">Travelers</th>
                <td>{{ travelerNames }}</td>
              </tr>
              <tr>
                <th scope="row">Options</th>
                <td>{{ options || 'None' }}</td>
              </tr>
              <tr v-if="booking.promoCode">
                <th scope="row">Promo code</th>
                <td>{{ booking.promoCode }}</td>
              </tr>
              <tr>
                <th scope="row">Payment</th>
                <td>
                  Card •••• {{ booking.payment?.last4 || '----' }} ·
                  {{ formatTimestamp(booking.payment?.paidAt) }}
                </td>
              </tr>
            </tbody>
          </table>

          <div v-if="status === 'cancelled'" class="notice">
            <strong>Cancelled</strong> on {{ formatTimestamp(booking.cancelledAt) }}.
            <template v-if="booking.refund">
              Refund: <strong>{{ euro(booking.refund.amount) }}</strong> ({{
                percent(booking.refund.rate)
              }}).
            </template>
          </div>
          <div v-else-if="cancellation.allowed" class="notice warn">
            <strong>Cancellation</strong> — departure in {{ cancellation.days }} day{{
              cancellation.days === 1 ? '' : 's'
            }}
            ({{ refundPolicy(cancellation.rate) }}): refund of
            <strong>{{ percent(cancellation.rate) }} = {{ euro(cancellation.amount) }}</strong
            >.
          </div>
          <p v-else class="ui-muted">{{ cancellation.reason }}</p>

          <template #footer>
            <div class="ui-actions">
              <BaseButton v-if="cancellation.allowed" variant="danger" @click="confirming = true"
                >Cancel this booking</BaseButton
              >
              <RouterLink
                class="invoice-link"
                :to="{ name: 'booking-invoice', params: { id: booking.id } }"
                >Print invoice</RouterLink
              >
            </div>
          </template>
        </BaseCard>

        <BaseCard title="Price">
          <BookingPrice :booking="booking" />
          <p class="ui-muted note">Price frozen when the booking was paid.</p>
        </BaseCard>
      </div>

      <BaseModal
        v-model="confirming"
        :title="`Cancel ${booking.reference}?`"
        title-id="cancel-booking-title"
      >
        <p>
          The departure is in {{ cancellation.days }} day{{ cancellation.days === 1 ? '' : 's' }}.
          According to the cancellation policy you will be refunded
          <strong>{{ euro(cancellation.amount) }}</strong> ({{ percent(cancellation.rate) }}).
        </p>
        <p class="ui-muted">This cannot be undone.</p>
        <template #footer>
          <BaseButton @click="confirming = false">Keep my booking</BaseButton>
          <BaseButton variant="danger" :disabled="cancelling" @click="cancelBooking">
            Yes, cancel
          </BaseButton>
        </template>
      </BaseModal>
    </template>
  </main>
</template>

<script>
import { mapStores } from 'pinia'
import AppIcon from '../components/AppIcon.vue'
import BaseBadge from '../components/BaseBadge.vue'
import BaseButton from '../components/BaseButton.vue'
import BaseCard from '../components/BaseCard.vue'
import BaseModal from '../components/BaseModal.vue'
import BookingPrice from '../components/booking/BookingPrice.vue'
import { useAuthStore } from '../stores/auth.js'
import { useBookingStore } from '../stores/bookings.js'
import { useNotificationStore } from '../stores/notifications.js'
import { usePackageStore } from '../stores/packages.js'
import { addDays, displayStatus } from '../utils/adminBookings.js'
import { todayISO } from '../utils/adminPackages.js'
import {
  cancellationInfo,
  formatDay,
  formatTimestamp,
  optionLabels,
  refundPolicy,
} from '../utils/bookingRecords.js'
import { formatEuro } from '../utils/pricing.js'

export default {
  name: 'BookingDetailView',
  components: { AppIcon, BaseBadge, BaseButton, BaseCard, BaseModal, BookingPrice },
  props: {
    id: { type: String, required: true },
  },
  data() {
    return { confirming: false, cancelling: false }
  },
  computed: {
    ...mapStores(useAuthStore, useBookingStore, useNotificationStore, usePackageStore),
    booking() {
      const booking = this.bookingsStore.getById(this.id)
      const user = this.authStore.currentUser
      if (!booking || !user) return null
      return booking.userId === user.id || user.role === 'admin' ? booking : null
    },
    pkg() {
      return this.booking ? this.packagesStore.getById(this.booking.packageId) : null
    },
    status() {
      return displayStatus(this.booking, this.pkg, todayISO())
    },
    cancellation() {
      return cancellationInfo(this.booking, this.pkg)
    },
    returnDate() {
      const days = Number(this.pkg?.durationDays)
      return Number.isInteger(days) && days > 0 ? addDays(this.booking.departureDate, days) : null
    },
    travelerNames() {
      const adults = Number(this.booking.travelers?.adults) || 0
      const names = this.booking.travelerNames ?? []
      return names.map((name, i) => (i >= adults ? `${name} (child)` : name)).join(', ') || '—'
    },
    options() {
      return optionLabels(this.booking, this.pkg).join(', ')
    },
  },
  methods: {
    euro: formatEuro,
    formatDay,
    formatTimestamp,
    refundPolicy,
    percent: (rate) => `${Math.round((Number(rate) || 0) * 100)} %`,
    cancelBooking() {
      if (this.cancelling) return
      this.cancelling = true
      try {
        const cancelled = this.bookingsStore.cancel(this.booking.id)
        this.notificationsStore.success(
          `Booking ${cancelled.reference} cancelled. Refund: ${formatEuro(cancelled.refund.amount)}`,
        )
      } catch (error) {
        this.notificationsStore.error(error.message)
      } finally {
        this.cancelling = false
        this.confirming = false
      }
    },
  },
}
</script>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-weight: 600;
}
h1 .badge {
  vertical-align: middle;
  margin-left: 6px;
  font-family: var(--sans);
  letter-spacing: 0;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 20px;
  align-items: start;
}
.facts {
  width: 100%;
  border-collapse: collapse;
}
.facts th,
.facts td {
  padding: 8px 6px;
  border-bottom: 1px solid var(--border);
  text-align: left;
  vertical-align: top;
}
.facts th {
  width: 120px;
  color: var(--muted);
  font-weight: 600;
}
.notice {
  margin: 16px 0 0;
  padding: 12px 14px;
  border: 1px solid var(--border);
  border-left: 4px solid var(--muted);
  border-radius: 8px;
  background: var(--bg);
}
.notice.warn {
  border-left-color: var(--warn);
}
.note {
  margin: 12px 0 0;
  font-size: 13px;
}
.invoice-link {
  display: inline-flex;
  padding: 10px 18px;
  border: 1px solid var(--border);
  border-radius: 8px;
  color: var(--text);
  font-weight: 600;
}
.invoice-link:hover {
  border-color: var(--primary);
  color: var(--primary);
  text-decoration: none;
}
@media (max-width: 860px) {
  .layout {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
