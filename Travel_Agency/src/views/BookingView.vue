<template>
  <main class="page-container booking">
    <div v-if="!pkg" class="not-found">
      <p>This package does not exist or is no longer available.</p>
      <RouterLink :to="{ name: 'packages' }">See all trips</RouterLink>
    </div>

    <template v-else>
      <RouterLink class="back" :to="{ name: 'package-detail', params: { id: pkg.id } }">
        <AppIcon name="back" :size="16" /> Back to the trip
      </RouterLink>
      <div class="page-intro">
        <h1>Book {{ pkg.title }}</h1>
      </div>
      <BookingStepper :steps="stepLabels" :current="step" />

      <div class="layout">
        <form class="card" novalidate @submit.prevent="next">
          <StepDateTravelers
            v-if="step === 0"
            v-model:date="draft.date"
            v-model:adults="draft.adults"
            v-model:children="draft.children"
            :pkg="pkg"
            :bookings="bookings"
            :errors="errors"
          />

          <StepOptions
            v-else-if="step === 1"
            v-model:option-ids="draft.optionIds"
            v-model:names="draft.names"
            :pkg="pkg"
            :adults="draft.adults"
            :promo="promo"
            :promo-error="promoError"
            :errors="errors"
            @apply-promo="applyPromo"
            @remove-promo="removePromo"
          />

          <section v-else-if="step === 2" class="step review">
            <h2>3. Summary</h2>
            <ul>
              <li><strong>Package:</strong> {{ pkg.title }} ({{ pkg.durationDays }} days)</li>
              <li>
                <strong>Departure:</strong>
                {{ formatDay(draft.date) }}
              </li>
              <li><strong>Travelers:</strong> {{ draft.names.join(', ') }}</li>
              <li><strong>Options:</strong> {{ chosenOptions || 'none' }}</li>
              <li v-if="promo"><strong>Promo code:</strong> {{ promo.code }}</li>
              <li><strong>Total:</strong> {{ euro(price.total) }}</li>
            </ul>
            <p class="muted">You can still go back and change anything before paying.</p>
          </section>

          <StepPayment v-else v-model="card" :errors="errors" />

          <p v-if="errors.payment" class="error" role="alert">{{ errors.payment }}</p>

          <div class="actions">
            <button
              v-if="step > 0"
              type="button"
              class="btn-ghost"
              :disabled="paying"
              @click="back"
            >
              Back
            </button>
            <button type="submit" class="btn-primary" :disabled="paying">
              {{ submitLabel }}
            </button>
          </div>
        </form>

        <PriceSummary
          :pkg="pkg"
          :price="price"
          :date="draft.date"
          :adults="draft.adults"
          :children="draft.children"
          :promo="promo"
        />
      </div>
    </template>
  </main>
</template>

<script>
import BookingStepper from '../components/booking/BookingStepper.vue'
import StepDateTravelers from '../components/booking/StepDateTravelers.vue'
import StepOptions from '../components/booking/StepOptions.vue'
import PriceSummary from '../components/booking/PriceSummary.vue'
import StepPayment from '../components/booking/StepPayment.vue'
import AppIcon from '../components/AppIcon.vue'
import { mapStores } from 'pinia'
import { useAuthStore } from '../stores/auth.js'
import { useBookingStore } from '../stores/bookings.js'
import { useNotificationStore } from '../stores/notifications.js'
import { computePrice, formatEuro, validatePromo } from '../utils/pricing.js'
import { validateTravelers, validateNames, validateCard } from '../utils/validators.js'
import { buildBooking, formatDay } from '../utils/bookingRecords.js'
import {
  getPackage,
  getBookings,
  getPromos,
  saveDraft,
  loadDraft,
  clearDraft,
} from '../services/bookingData.js'

const emptyCard = () => ({ holder: '', number: '', expiry: '', cvc: '' })

export default {
  name: 'BookingView',
  components: {
    AppIcon,
    BookingStepper,
    StepDateTravelers,
    StepOptions,
    PriceSummary,
    StepPayment,
  },
  props: {
    packageId: { type: String, required: true },
  },
  data() {
    const saved = loadDraft(this.packageId)
    return {
      bookings: getBookings(),
      step: saved?.step ?? 0,
      draft: saved?.draft ?? {
        date: '',
        adults: 1,
        children: 0,
        optionIds: [],
        names: [''],
        promoCode: null,
      },
      errors: {},
      promoError: '',
      // the card stays in memory only: never in the saved draft nor in the booking
      card: emptyCard(),
      paying: false,
      stepLabels: ['Date & travelers', 'Options & names', 'Summary', 'Payment'],
    }
  },
  computed: {
    ...mapStores(useAuthStore, useBookingStore, useNotificationStore),
    submitLabel() {
      if (this.step < 2) return 'Continue'
      if (this.step === 2) return 'Continue to payment'
      return this.paying ? 'Processing payment...' : `Pay ${formatEuro(this.price.total)}`
    },
    pkg() {
      return getPackage(this.packageId)
    },
    travelersCount() {
      const count = Number(this.draft.adults) + Number(this.draft.children)
      return Number.isInteger(count) && count >= 1 && count <= 9 ? count : 1
    },
    promo() {
      if (!this.draft.promoCode) return null
      const r = validatePromo(this.draft.promoCode, this.subtotal, getPromos())
      return r.ok ? r.promo : null
    },
    subtotal() {
      const p = computePrice(this.pkg, this.draft, this.draft.optionIds)
      return p.base + p.options
    },
    price() {
      return computePrice(this.pkg, this.draft, this.draft.optionIds, this.promo)
    },
    chosenOptions() {
      return (this.pkg.options || [])
        .filter((o) => this.draft.optionIds.includes(o.id))
        .map((o) => o.label)
        .join(', ')
    },
  },
  watch: {
    packageId() {
      const saved = loadDraft(this.packageId)
      this.draft = saved?.draft ?? {
        date: '',
        adults: 1,
        children: 0,
        optionIds: [],
        names: [''],
        promoCode: null,
      }
      this.step = saved?.step ?? 0
      this.bookings = getBookings()
      this.errors = {}
      this.promoError = ''
      this.card = emptyCard()
    },
    subtotal() {
      if (!this.draft.promoCode) return
      const result = validatePromo(this.draft.promoCode, this.subtotal, getPromos())
      if (!result.ok) {
        this.draft.promoCode = null
        this.promoError = result.error
      }
    },
    // keep one name field per traveler
    travelersCount: {
      immediate: true,
      handler(n) {
        const names = this.draft.names.slice(0, n)
        while (names.length < n) names.push('')
        this.draft.names = names
      },
    },
    draft: {
      deep: true,
      handler() {
        saveDraft(this.packageId, { step: this.step, draft: this.draft })
      },
    },
    step() {
      saveDraft(this.packageId, { step: this.step, draft: this.draft })
      window.scrollTo?.({ top: 0, behavior: 'smooth' })
    },
  },
  methods: {
    euro: formatEuro,
    formatDay,
    next() {
      if (this.paying) return
      this.bookings = getBookings()
      this.errors = validateTravelers(this.draft, this.pkg, this.bookings)
      if (Object.keys(this.errors).length) {
        this.step = 0
        return
      }
      if (this.step > 0) {
        this.errors = validateNames(this.draft.names)
        if (Object.keys(this.errors).length) {
          this.step = 1
          return
        }
      }
      if (this.step === 3) return this.pay()
      this.step++
    },
    back() {
      this.errors = {}
      this.step--
    },
    async pay() {
      this.errors = validateCard(this.card)
      if (Object.keys(this.errors).length) return
      // the promo code may have expired or been disabled since it was applied
      let promo = null
      if (this.draft.promoCode) {
        const check = validatePromo(this.draft.promoCode, this.subtotal, getPromos())
        if (!check.ok) {
          this.draft.promoCode = null
          this.promoError = check.error
          this.step = 1
          return
        }
        promo = check.promo
      }
      const userId = this.authStore.currentUser?.id
      if (!userId) {
        this.errors = { payment: 'Your session has expired. Please log in again.' }
        return
      }
      this.paying = true
      try {
        const booking = this.bookingsStore.create(
          buildBooking({ pkg: this.pkg, draft: this.draft, promo, card: this.card, userId }),
        )
        this.card = emptyCard()
        clearDraft(this.packageId)
        await this.$router.replace({ name: 'booking-confirmation', params: { id: booking.id } })
        this.notificationsStore.success(`Booking ${booking.reference} confirmed`)
      } catch (error) {
        this.errors = { payment: error.message || 'The payment could not be completed.' }
      } finally {
        this.paying = false
      }
    },
    applyPromo(code) {
      const r = validatePromo(code, this.subtotal, getPromos())
      this.promoError = r.error || ''
      this.draft.promoCode = r.ok ? r.promo.code : null
    },
    removePromo() {
      this.draft.promoCode = null
      this.promoError = ''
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
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}
.card {
  border: 1px solid var(--border);
  border-radius: var(--radius-lg);
  padding: 24px;
  background: var(--surface);
  box-shadow: var(--shadow);
}
.actions {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  margin-top: 8px;
}
.actions .btn-primary {
  margin-left: auto;
}
.btn-primary {
  padding: 11px 20px;
  border: 0;
  border-radius: 8px;
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
  cursor: pointer;
}
.btn-primary:hover:not(:disabled) {
  background: var(--primary-hover);
}
.btn-ghost {
  padding: 11px 18px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: transparent;
  color: var(--primary);
  font-weight: 600;
  cursor: pointer;
}
.btn-ghost:hover:not(:disabled) {
  border-color: var(--primary);
  background: var(--soft);
}
.review ul {
  padding-left: 18px;
  line-height: 1.8;
}
.muted {
  color: var(--muted);
}
.error {
  color: var(--danger);
  font-size: 14px;
}
.not-found {
  padding: 40px;
  text-align: center;
  color: var(--muted);
}
@media (max-width: 860px) {
  .layout {
    grid-template-columns: 1fr;
  }
}
</style>
