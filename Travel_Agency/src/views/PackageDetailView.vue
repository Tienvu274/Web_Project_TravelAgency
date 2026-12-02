<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import { useWishlistStore } from '../stores/wishlist.js'
import PackageReviews from '../components/PackageReviews.vue'
import BaseButton from '../components/BaseButton.vue'
const route = useRoute(),
  store = usePackageStore(),
  wishlist = useWishlistStore()
const pkg = computed(() => store.activePackages.find((p) => p.id === route.params.id))
const departures = computed(
  () => pkg.value?.departures?.filter((d) => d.date >= new Date().toISOString().slice(0, 10)) ?? [],
)
</script>
<template>
  <main class="page-container">
    <RouterLink to="/packages">← All packages</RouterLink
    ><template v-if="pkg"
      ><div class="trip-detail">
        <div>
          <img
            v-for="(img, i) in pkg.images ?? []"
            :key="i"
            :src="img"
            :alt="`${pkg.destination} view ${i + 1}`"
          />
        </div>
        <section class="trip-panel">
          <h1>{{ pkg.title }}</h1>
          <p>{{ pkg.destination }}, {{ pkg.country }} · {{ pkg.durationDays }} days</p>
          <p>{{ pkg.description }}</p>
          <h2>€{{ pkg.pricePerAdult }} / adult</h2>
          <h3>Upcoming departures</h3>
          <ul>
            <li v-for="d in departures" :key="d.date">{{ d.date }}</li>
          </ul>
          <p v-if="!departures.length">No upcoming departures.</p>
          <h3>Optional extras</h3>
          <ul>
            <li v-for="o in pkg.options ?? []" :key="o.id">{{ o.label }} — €{{ o.price }}</li>
          </ul>
          <div class="ui-actions">
            <RouterLink
              v-if="departures.length"
              class="trip-link"
              :to="{ name: 'book', params: { packageId: pkg.id } }"
              >Book this trip</RouterLink
            ><BaseButton
              :aria-pressed="wishlist.ids.includes(pkg.id)"
              @click="wishlist.toggle(pkg.id)"
              >{{
                wishlist.ids.includes(pkg.id) ? 'Remove from wishlist' : 'Save trip'
              }}</BaseButton
            >
          </div>
        </section>
      </div>
      <PackageReviews :key="pkg.id" :package-id="pkg.id"
    /></template>
    <h1 v-else>Package unavailable</h1>
  </main>
</template>
