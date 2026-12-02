<script setup>
import { computed } from 'vue'
import { useWishlistStore } from '../stores/wishlist.js'
import { packageImage } from '../utils/packageImages.js'
import AppIcon from './AppIcon.vue'

const props = defineProps({ pkg: { type: Object, required: true } })
const wishlist = useWishlistStore()

const saved = computed(() => wishlist.ids.includes(props.pkg.id))
const image = computed(() => packageImage(props.pkg, 800))
const nextDeparture = computed(() => {
  const today = new Date().toISOString().slice(0, 10)
  const dates = (props.pkg.departures ?? [])
    .map((d) => d?.date)
    .filter((d) => typeof d === 'string' && d >= today)
    .sort()
  if (!dates.length) return ''
  return new Date(`${dates[0]}T00:00:00`).toLocaleString('en-GB', {
    month: 'long',
    year: 'numeric',
  })
})
const category = computed(() => {
  const c = String(props.pkg.category ?? '')
  return c.charAt(0).toUpperCase() + c.slice(1)
})
const price = computed(() =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number(props.pkg.pricePerAdult) || 0),
)
</script>

<template>
  <article class="trip-card">
    <div class="trip-media">
      <img v-if="image" :src="image" :alt="`${pkg.destination}, ${pkg.country}`" loading="lazy" />
      <span v-if="category" class="trip-tag">{{ category }}</span>
      <button
        type="button"
        class="save-button"
        :class="{ saved }"
        :aria-pressed="saved"
        :aria-label="saved ? `Remove ${pkg.title} from saved trips` : `Save ${pkg.title}`"
        @click="wishlist.toggle(pkg.id)"
      >
        <AppIcon name="heart" :size="18" />
      </button>
    </div>
    <div class="trip-body">
      <p class="trip-country"><AppIcon name="pin" :size="14" /> {{ pkg.country }}</p>
      <h3 class="trip-title">
        <RouterLink
          :to="{ name: 'package-detail', params: { id: pkg.id } }"
          class="trip-title-link"
          >{{ pkg.title }}</RouterLink
        >
      </h3>
      <p class="trip-meta">
        <span><AppIcon name="clock" :size="15" /> {{ pkg.durationDays }} days</span>
        <span v-if="nextDeparture"
          ><AppIcon name="calendar" :size="15" /> From {{ nextDeparture }}</span
        >
      </p>
      <div class="trip-foot">
        <p class="trip-price">
          <strong>{{ price }}</strong> <span>/ adult</span>
        </p>
        <span class="trip-go" aria-hidden="true"><AppIcon name="arrow" :size="17" /></span>
      </div>
    </div>
  </article>
</template>
