<script setup>
import { useWishlistStore } from '../stores/wishlist.js'
import BaseButton from './BaseButton.vue'
defineProps({ pkg: { type: Object, required: true } })
const wishlist = useWishlistStore()
</script>
<template>
  <article class="trip-card">
    <img v-if="pkg.images?.length" :src="pkg.images[0]" :alt="pkg.destination" loading="lazy" />
    <div class="trip-body">
      <p class="ui-muted">{{ pkg.country }} · {{ pkg.category }} · {{ pkg.durationDays }} days</p>
      <h2>{{ pkg.title }}</h2>
      <p>{{ pkg.description }}</p>
      <p>
        <strong>€{{ pkg.pricePerAdult }}</strong> / adult
      </p>
      <div class="ui-actions">
        <RouterLink class="trip-link" :to="{ name: 'package-detail', params: { id: pkg.id } }"
          >View details</RouterLink
        ><BaseButton
          :aria-pressed="wishlist.ids.includes(pkg.id)"
          @click="wishlist.toggle(pkg.id)"
          >{{ wishlist.ids.includes(pkg.id) ? 'Remove from wishlist' : 'Save trip' }}</BaseButton
        >
      </div>
    </div>
  </article>
</template>
