<script setup>
import { computed, reactive, ref } from 'vue'
import BaseButton from '../BaseButton.vue'
import BaseInput from '../BaseInput.vue'
import { CATEGORIES, validatePackageForm } from '../../utils/packageForm.js'
import { todayISO } from '../../utils/adminPackages.js'

const props = defineProps({
  initial: { type: Object, required: true },
  packageId: { type: String, default: null },
  originalDates: { type: Array, default: () => [] },
  bookings: { type: Array, default: () => [] },
  submitLabel: { type: String, default: 'Save' },
  saving: Boolean,
})
const emit = defineEmits(['submit', 'cancel'])

const form = reactive(JSON.parse(JSON.stringify(props.initial)))
const touched = reactive({})
const submitted = ref(false)
const today = todayISO()

const result = computed(() =>
  validatePackageForm(form, {
    packageId: props.packageId,
    originalDates: props.originalDates,
    bookings: props.bookings,
    today,
  }),
)
const show = (key) => submitted.value || touched[key]
const err = (key) => (show(key) ? result.value.fields[key] || '' : '')
const depErr = (i, key) =>
  submitted.value || touched[`dep${i}.${key}`] ? result.value.departures[i]?.[key] || '' : ''
const touch = (key) => (touched[key] = true)

function addDeparture() {
  form.departures.push({ date: '', seats: 20 })
}
function removeDeparture(index) {
  form.departures.splice(index, 1)
  // shift touched flags so errors stay on the right row
  Object.keys(touched)
    .filter((k) => k.startsWith('dep'))
    .forEach((k) => delete touched[k])
}
function onSubmit() {
  submitted.value = true
  if (!result.value.valid || props.saving) return
  emit('submit', JSON.parse(JSON.stringify(form)))
}
</script>

<template>
  <form class="package-form" novalidate @submit.prevent="onSubmit">
    <div class="grid">
      <BaseInput
        id="pkg-title"
        v-model="form.title"
        label="Title"
        required
        maxlength="100"
        :error="err('title')"
        @blur="touch('title')"
      />
      <div class="ui-field">
        <label for="pkg-category">Category <span>*</span></label>
        <select
          id="pkg-category"
          v-model="form.category"
          :aria-invalid="Boolean(err('category'))"
          :aria-describedby="err('category') ? 'pkg-category-error' : undefined"
          @blur="touch('category')"
          @change="touch('category')"
        >
          <option value="" disabled>Choose…</option>
          <option v-for="c in CATEGORIES" :key="c" :value="c">{{ c }}</option>
        </select>
        <span v-if="err('category')" id="pkg-category-error" class="error">{{
          err('category')
        }}</span>
      </div>
      <BaseInput
        id="pkg-destination"
        v-model="form.destination"
        label="Destination (city)"
        required
        :error="err('destination')"
        @blur="touch('destination')"
      />
      <BaseInput
        id="pkg-country"
        v-model="form.country"
        label="Country"
        required
        :error="err('country')"
        @blur="touch('country')"
      />
      <BaseInput
        id="pkg-price"
        v-model="form.pricePerAdult"
        type="number"
        label="Price per adult (€)"
        required
        min="0.01"
        step="0.01"
        :error="err('pricePerAdult')"
        @blur="touch('pricePerAdult')"
      />
      <BaseInput
        id="pkg-duration"
        v-model="form.durationDays"
        type="number"
        label="Duration (days)"
        required
        min="1"
        step="1"
        :error="err('durationDays')"
        @blur="touch('durationDays')"
      />
      <BaseInput
        id="pkg-child-discount"
        v-model="form.childDiscountPercent"
        type="number"
        label="Child discount (%)"
        required
        min="0"
        max="100"
        :error="err('childDiscountPercent')"
        @blur="touch('childDiscountPercent')"
      />
      <BaseInput
        id="pkg-image"
        v-model="form.image"
        type="url"
        label="Cover image URL"
        placeholder="https://…"
        :error="err('image')"
        @blur="touch('image')"
      />
    </div>

    <div class="ui-field">
      <label for="pkg-description">Description <span>*</span></label>
      <textarea
        id="pkg-description"
        v-model="form.description"
        rows="4"
        :aria-invalid="Boolean(err('description'))"
        :aria-describedby="err('description') ? 'pkg-description-error' : undefined"
        @blur="touch('description')"
      />
      <span v-if="err('description')" id="pkg-description-error" class="error">{{
        err('description')
      }}</span>
    </div>

    <fieldset>
      <legend>Departures</legend>
      <p v-if="!form.departures.length" class="ui-muted small">No departure dates yet.</p>
      <div v-for="(dep, i) in form.departures" :key="i" class="departure">
        <BaseInput
          :id="`dep-date-${i}`"
          v-model="dep.date"
          type="date"
          label="Date"
          required
          :error="depErr(i, 'date')"
          @blur="touch(`dep${i}.date`)"
          @change="touch(`dep${i}.date`)"
        />
        <BaseInput
          :id="`dep-seats-${i}`"
          v-model="dep.seats"
          type="number"
          label="Seats"
          required
          min="0"
          step="1"
          :error="depErr(i, 'seats')"
          @blur="touch(`dep${i}.seats`)"
        />
        <BaseButton
          size="small"
          variant="danger"
          class="remove"
          :aria-label="`Remove departure ${dep.date || i + 1}`"
          @click="removeDeparture(i)"
        >
          Remove
        </BaseButton>
      </div>
      <p v-for="msg in result.departuresGeneral" :key="msg" class="error" role="alert">
        {{ msg }}
      </p>
      <BaseButton size="small" @click="addDeparture">+ Add departure</BaseButton>
    </fieldset>

    <div class="checks">
      <label><input v-model="form.featured" type="checkbox" /> Featured on home page</label>
      <label><input v-model="form.active" type="checkbox" /> Visible in the catalogue</label>
    </div>

    <div class="ui-actions">
      <BaseButton type="submit" variant="primary" :disabled="!result.valid || saving">
        {{ submitLabel }}
      </BaseButton>
      <BaseButton @click="emit('cancel')">Cancel</BaseButton>
      <span v-if="!result.valid" class="ui-muted small">Fix the highlighted fields to save.</span>
    </div>
  </form>
</template>

<style scoped>
.package-form {
  display: grid;
  gap: 18px;
}
.grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
  gap: 14px 18px;
}
.ui-field {
  display: grid;
  gap: 5px;
}
label {
  font-size: 13px;
  font-weight: 600;
}
select,
textarea {
  width: 100%;
  min-width: 0;
  padding: 10px 12px;
  border: 1px solid var(--border);
  border-radius: 8px;
  background: var(--surface);
  color: var(--text);
}
select[aria-invalid='true'],
textarea[aria-invalid='true'] {
  border-color: var(--danger);
}
textarea {
  resize: vertical;
}
.error {
  color: var(--danger);
  font-size: 12px;
  margin: 0;
}
fieldset {
  display: grid;
  gap: 12px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 14px 16px;
  margin: 0;
}
legend {
  font-weight: 700;
  padding: 0 6px;
}
.departure {
  display: grid;
  grid-template-columns: minmax(0, 1fr) minmax(0, 140px) auto;
  gap: 12px;
  align-items: start;
}
.remove {
  margin-top: 26px;
}
.checks {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
}
.checks label {
  display: flex;
  gap: 8px;
  align-items: center;
  font-weight: 500;
}
.small {
  font-size: 12px;
  margin: 0;
}
@media (max-width: 520px) {
  .departure {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .remove {
    margin-top: 0;
    grid-column: 1 / -1;
    justify-self: start;
  }
}
</style>
