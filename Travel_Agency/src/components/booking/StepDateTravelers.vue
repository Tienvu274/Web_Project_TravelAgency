<template>
  <section class="step">
    <h2>1. Departure date and travelers</h2>

    <fieldset class="field">
      <legend>Departure date</legend>
      <div class="dates">
        <label
          v-for="dep in departures"
          :key="dep.date"
          class="date-card"
          :class="{ selected: date === dep.date, disabled: dep.left === 0 || dep.past }"
        >
          <input
            type="radio"
            name="departure"
            :value="dep.date"
            :checked="date === dep.date"
            :disabled="dep.left === 0 || dep.past"
            @change="$emit('update:date', dep.date)"
          />
          <strong>{{ formatDate(dep.date) }}</strong>
          <small v-if="dep.past">Past</small>
          <small v-else-if="dep.left === 0">Sold out</small>
          <small v-else>{{ dep.left }} seat(s) left</small>
        </label>
      </div>
      <p v-if="errors.date" class="error">{{ errors.date }}</p>
    </fieldset>

    <div class="counters">
      <div class="field">
        <label for="adults">Adults</label>
        <div class="counter">
          <button type="button" :disabled="adults <= 1" @click="$emit('update:adults', adults - 1)">
            −
          </button>
          <input
            id="adults"
            type="number"
            min="1"
            :max="max"
            :value="adults"
            @input="$emit('update:adults', toInt($event.target.value))"
          />
          <button
            type="button"
            :disabled="adults + children >= max"
            @click="$emit('update:adults', adults + 1)"
          >
            +
          </button>
        </div>
        <p v-if="errors.adults" class="error">{{ errors.adults }}</p>
      </div>

      <div class="field">
        <label for="children"
          >Children <small>(under 12, −{{ childPercent }} %)</small></label
        >
        <div class="counter">
          <button
            type="button"
            :disabled="children <= 0"
            @click="$emit('update:children', children - 1)"
          >
            −
          </button>
          <input
            id="children"
            type="number"
            min="0"
            :max="max"
            :value="children"
            @input="$emit('update:children', toInt($event.target.value))"
          />
          <button
            type="button"
            :disabled="adults + children >= max"
            @click="$emit('update:children', children + 1)"
          >
            +
          </button>
        </div>
        <p v-if="errors.children" class="error">{{ errors.children }}</p>
      </div>
    </div>
    <p v-if="errors.travelers" class="error">{{ errors.travelers }}</p>
  </section>
</template>

<script>
import { seatsLeft, MAX_TRAVELERS } from '../../utils/validators.js'
import { toDay } from '../../utils/pricing.js'

export default {
  name: 'StepDateTravelers',
  props: {
    pkg: { type: Object, required: true },
    bookings: { type: Array, default: () => [] },
    date: { type: String, default: '' },
    adults: { type: Number, default: 1 },
    children: { type: Number, default: 0 },
    errors: { type: Object, default: () => ({}) },
  },
  emits: ['update:date', 'update:adults', 'update:children'],
  data() {
    return { max: MAX_TRAVELERS }
  },
  computed: {
    departures() {
      const today = toDay(new Date())
      return (this.pkg.departures || []).map((d) => ({
        ...d,
        past: toDay(d.date) <= today,
        left: seatsLeft(this.pkg, d.date, this.bookings),
      }))
    },
    childPercent() {
      return Math.round((this.pkg.childDiscount || 0) * 100)
    },
  },
  methods: {
    toInt(v) {
      const n = parseInt(v, 10)
      return Number.isNaN(n) ? 0 : n
    },
    formatDate(d) {
      return new Date(d + 'T00:00:00').toLocaleDateString('en-GB', {
        weekday: 'short',
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    },
  },
}
</script>

<style scoped>
@import './booking.css';
.dates {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(150px, 1fr));
  gap: 10px;
}
.date-card {
  border: 2px solid var(--border);
  border-radius: 10px;
  padding: 12px;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.date-card input {
  position: absolute;
  opacity: 0;
  pointer-events: none;
}
.date-card.selected {
  border-color: var(--primary);
  background: var(--bg);
}
.date-card.disabled {
  opacity: 0.45;
  cursor: not-allowed;
}
.date-card small {
  color: var(--muted);
}
.counters {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 16px;
}
.counter {
  display: flex;
  align-items: center;
  gap: 6px;
}
.counter input {
  width: 64px;
  text-align: center;
}
.counter button {
  width: 36px;
  height: 36px;
  border-radius: 8px;
  border: 1px solid var(--border);
  background: var(--surface);
  font-size: 18px;
  cursor: pointer;
}
.counter button:disabled {
  opacity: 0.4;
  cursor: not-allowed;
}
@media (max-width: 600px) {
  .counters {
    grid-template-columns: 1fr;
  }
}
</style>
