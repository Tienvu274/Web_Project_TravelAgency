<template>
  <dl class="booking-price">
    <dt>{{ travelers }}</dt>
    <dd>{{ euro(price.base) }}</dd>
    <template v-if="price.options">
      <dt>Options</dt>
      <dd>{{ euro(price.options) }}</dd>
    </template>
    <template v-if="price.discount">
      <dt>Promo {{ booking.promoCode || '' }}</dt>
      <dd class="discount">− {{ euro(price.discount) }}</dd>
    </template>
    <dt class="total">Total</dt>
    <dd class="total">{{ euro(price.total) }}</dd>
  </dl>
</template>

<script>
import { formatEuro } from '../../utils/pricing.js'
import { travelersLabel } from '../../utils/bookingRecords.js'

// Price frozen in the booking (never recomputed from the current package price).
export default {
  name: 'BookingPrice',
  props: {
    booking: { type: Object, required: true },
  },
  computed: {
    price() {
      const value = (key) =>
        Number.isFinite(Number(this.booking.price?.[key])) ? Number(this.booking.price[key]) : 0
      return {
        base: value('base'),
        options: value('options'),
        discount: value('discount'),
        total: value('total'),
      }
    },
    travelers() {
      return travelersLabel(this.booking.travelers)
    },
  },
  methods: { euro: formatEuro },
}
</script>

<style scoped>
.booking-price {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px 0;
  margin: 0;
  font-size: 14px;
}
dt {
  padding-right: 12px;
}
dd {
  margin: 0;
  text-align: right;
  white-space: nowrap;
}
.discount {
  color: var(--ok);
}
.total {
  border-top: 1px solid var(--border);
  padding-top: 10px;
  margin-top: 4px;
  font-size: 17px;
  font-weight: 700;
}
</style>
