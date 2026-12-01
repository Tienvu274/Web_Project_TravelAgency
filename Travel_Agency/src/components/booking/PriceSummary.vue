<template>
  <aside class="summary">
    <h3>{{ pkg.title }}</h3>
    <p class="muted">{{ pkg.destination }}, {{ pkg.country }} · {{ pkg.durationDays }} days</p>
    <p v-if="date" class="muted">
      Departure: {{ new Date(date + 'T00:00:00').toLocaleDateString('en-GB') }}
    </p>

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
        <dt>Promo {{ promo ? `${promo.code} (${promoLabel(promo)})` : '' }}</dt>
        <dd class="discount">− {{ euro(price.discount) }}</dd>
      </template>
    </dl>
    <p class="total">
      <span>Total</span><strong>{{ euro(price.total) }}</strong>
    </p>
    <slot />
  </aside>
</template>

<script>
import { formatEuro, promoLabel, round2 } from '../../utils/pricing.js'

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
  methods: { euro: formatEuro, promoLabel },
}
</script>

<style scoped>
.summary {
  border: 1px solid var(--border);
  border-radius: 12px;
  padding: 18px;
  background: var(--surface);
  position: sticky;
  top: 16px;
}
h3 {
  margin: 0 0 4px;
}
.muted {
  color: var(--muted);
  margin: 2px 0;
  font-size: 14px;
}
dl {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 6px 12px;
  margin: 16px 0;
  font-size: 14px;
}
dt {
  color: var(--text);
}
dd {
  margin: 0;
  text-align: right;
}
.discount {
  color: var(--ok);
}
.total {
  display: flex;
  justify-content: space-between;
  border-top: 1px solid var(--border);
  padding-top: 12px;
  font-size: 18px;
  margin: 0 0 12px;
}
</style>
