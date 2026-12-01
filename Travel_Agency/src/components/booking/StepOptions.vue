<template>
  <section class="step">
    <h2>2. Options and travelers' names</h2>

    <fieldset class="field">
      <legend>Options</legend>
      <label v-for="opt in pkg.options" :key="opt.id" class="option">
        <input
          type="checkbox"
          :value="opt.id"
          :checked="optionIds.includes(opt.id)"
          @change="toggle(opt.id, $event.target.checked)"
        />
        <span class="opt-label">{{ opt.label }}</span>
        <span class="opt-price">
          {{ euro(opt.price) }} {{ opt.perPerson ? '/ person' : '(flat)' }}
        </span>
      </label>
      <p v-if="!pkg.options || !pkg.options.length" class="muted">No option for this package.</p>
    </fieldset>

    <fieldset class="field">
      <legend>Travelers</legend>
      <div v-for="(name, i) in names" :key="i" class="traveler">
        <label :for="'trav' + i"
          >{{ i < adults ? 'Adult' : 'Child' }} {{ i < adults ? i + 1 : i - adults + 1 }}</label
        >
        <input
          :id="'trav' + i"
          type="text"
          placeholder="First name Last name"
          :value="name"
          :class="{ invalid: errors[i] }"
          @input="setName(i, $event.target.value)"
        />
        <p v-if="errors[i]" class="error">{{ errors[i] }}</p>
      </div>
    </fieldset>

    <div class="field">
      <label for="promo">Promo code <small>(optional)</small></label>
      <div class="promo">
        <input
          id="promo"
          v-model.trim="code"
          type="text"
          placeholder="e.g. WINTER10"
          @keyup.enter="$emit('apply-promo', code)"
        />
        <button type="button" class="btn-secondary" @click="$emit('apply-promo', code)">
          Apply
        </button>
        <button v-if="promo" type="button" class="link" @click="removePromo">Remove</button>
      </div>
      <p v-if="promoError" class="error">{{ promoError }}</p>
      <p v-else-if="promo" class="success">
        Code {{ promo.code }} applied ({{ promoLabel(promo) }}).
      </p>
    </div>
  </section>
</template>

<script>
import { formatEuro, promoLabel } from '../../utils/pricing.js'

export default {
  name: 'StepOptions',
  props: {
    pkg: { type: Object, required: true },
    adults: { type: Number, required: true },
    optionIds: { type: Array, default: () => [] },
    names: { type: Array, default: () => [] },
    promo: { type: Object, default: null },
    promoError: { type: String, default: '' },
    errors: { type: Object, default: () => ({}) },
  },
  emits: ['update:optionIds', 'update:names', 'apply-promo', 'remove-promo'],
  data() {
    return { code: this.promo ? this.promo.code : '' }
  },
  methods: {
    euro: formatEuro,
    promoLabel,
    toggle(id, checked) {
      const next = checked ? [...this.optionIds, id] : this.optionIds.filter((o) => o !== id)
      this.$emit('update:optionIds', next)
    },
    setName(i, value) {
      const next = [...this.names]
      next[i] = value
      this.$emit('update:names', next)
    },
    removePromo() {
      this.code = ''
      this.$emit('remove-promo')
    },
  },
}
</script>

<style scoped>
@import './booking.css';
.option {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 10px;
  margin-bottom: 8px;
  cursor: pointer;
}
.opt-label {
  flex: 1;
}
.opt-price {
  color: var(--text);
  font-size: 14px;
}
.traveler {
  display: flex;
  flex-direction: column;
  gap: 4px;
  margin-bottom: 10px;
}
.traveler label {
  font-size: 14px;
  color: var(--text);
}
.promo {
  display: flex;
  gap: 8px;
  flex-wrap: wrap;
}
.promo input {
  flex: 1;
  min-width: 160px;
  text-transform: uppercase;
}
.btn-secondary {
  padding: 9px 14px;
  border-radius: 8px;
  border: 1px solid var(--primary);
  color: var(--primary);
  background: var(--surface);
  cursor: pointer;
}
.link {
  background: none;
  border: 0;
  color: var(--muted);
  text-decoration: underline;
  cursor: pointer;
}
.muted {
  color: var(--muted);
}
</style>
