<template>
  <aside class="summary">
    <h3>{{ pkg.title }}</h3>
    <p class="muted">{{ pkg.destination }}, {{ pkg.country }} · {{ pkg.durationDays }} days</p>
    <p v-if="date" class="muted">Departure: {{ new Date(date).toLocaleDateString('en-GB') }}</p>

    <dl>
      <dt>{{ adults }} adult(s) × {{ euro(pkg.pricePerAdult) }}</dt>
      <dd>{{ euro(adults * pkg.pricePerAdult) }}</dd>
      <template v-if="children">
        <dt>{{ children }} child(ren) × {{ euro(childPrice) }}</dt>
        <dd>{{ euro(children * childPrice) }}</dd>
      </template>
      <template v-if="price.options">
        <dt>Options</dt>
        <dd>{{ euro(price.options) }}</dd>
      </template>
      <template v-if="price.discount">
        <dt>Promo {{ promo ? promo.code : '' }}</dt>
        <dd class="discount">− {{ euro(price.discount) }}</dd>
      </template>
    </dl>
    <p class="total"><span>Total</span><strong>{{ euro(price.total) }}</strong></p>
    <slot />
  </aside>
</template>

<script>
import { formatEuro, round2 } from '../../utils/pricing.js'

export default {
  name: 'PriceSummary',
  props: {
    pkg: { type: Object, required: true },
    price: { type: Object, required: true },
    date: { type: String, default: '' },
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    promo: { type: Object, default: null },
  },
  computed: {
    childPrice() {
      return round2(this.pkg.pricePerAdult * (1 - (this.pkg.childDiscount || 0)))
    },
  },
  methods: { euro: formatEuro },
}
</script>

<style scoped>
.summary { border: 1px solid #e5e7eb; border-radius: 12px; padding: 18px; background: #fafbfc;
  position: sticky; top: 16px; }
h3 { margin: 0 0 4px; }
.muted { color: #6b7280; margin: 2px 0; font-size: 14px; }
dl { display: grid; grid-template-columns: 1fr auto; gap: 6px 12px; margin: 16px 0; font-size: 14px; }
dt { color: #374151; }
dd { margin: 0; text-align: right; }
.discount { color: #15803d; }
.total { display: flex; justify-content: space-between; border-top: 1px solid #e5e7eb;
  padding-top: 12px; font-size: 18px; margin: 0 0 12px; }
</style>
