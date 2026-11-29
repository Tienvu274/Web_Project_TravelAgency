<template>
  <main class="booking">
    <p v-if="!pkg" class="not-found">This package does not exist or is no longer available.</p>

    <template v-else>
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

          <section v-else class="step review">
            <h2>3. Review your booking</h2>
            <ul>
              <li><strong>Package:</strong> {{ pkg.title }} ({{ pkg.durationDays }} days)</li>
              <li>
                <strong>Departure:</strong>
                {{ new Date(draft.date + 'T00:00:00').toLocaleDateString('en-GB') }}
              </li>
              <li><strong>Travelers:</strong> {{ draft.names.join(', ') }}</li>
              <li><strong>Options:</strong> {{ chosenOptions || 'none' }}</li>
              <li v-if="promo"><strong>Promo code:</strong> {{ promo.code }}</li>
            </ul>
            <p class="muted">You can still go back and change anything before paying.</p>
          </section>

          <div class="actions">
            <button v-if="step > 0" type="button" class="btn-ghost" @click="back">Back</button>
            <button type="submit" class="btn-primary">
              {{ step < 2 ? 'Continue' : 'Continue to payment' }}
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
import { computePrice, validatePromo } from '../utils/pricing.js'
import { validateTravelers, validateNames } from '../utils/validators.js'
import {
  getPackage,
  getBookings,
  getPromos,
  saveDraft,
  loadDraft,
} from '../services/bookingData.js'

export default {
  name: 'BookingView',
  components: { BookingStepper, StepDateTravelers, StepOptions, PriceSummary },
  props: {
    packageId: { type: String, required: true },
  },
  emits: ['proceed'],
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
      stepLabels: ['Date & travelers', 'Options & names', 'Review'],
    }
  },
  computed: {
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
    next() {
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
      if (this.step === 2) return this.proceed()
      this.step++
    },
    back() {
      this.errors = {}
      this.step--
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
    proceed() {
      // Payment + creation of the booking = next task (useBookingStore().create()).
      const payload = { packageId: this.pkg.id, ...this.draft, price: this.price }
      this.$emit('proceed', payload)
      if (this.$router?.hasRoute('payment'))
        this.$router.push({ name: 'payment', params: { packageId: this.pkg.id } })
    },
  },
}
</script>

<style scoped>
.booking {
  max-width: 1100px;
  margin: 0 auto;
  padding: 24px 16px;
  font-family: system-ui, sans-serif;
}
.layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 320px;
  gap: 24px;
  align-items: start;
}
.card {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 20px;
  background: var(--surface);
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
.btn-ghost {
  padding: 11px 18px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  cursor: pointer;
}
.review ul {
  padding-left: 18px;
  line-height: 1.8;
}
.muted {
  color: var(--muted);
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
