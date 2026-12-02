<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import { filterPackages, paginate } from '../utils/packageFilters.js'
import PackageCard from '../components/PackageCard.vue'
import BaseButton from '../components/BaseButton.vue'
const route = useRoute(),
  router = useRouter(),
  store = usePackageStore()
const categories = computed(() => [...new Set(store.activePackages.map((p) => p.category))].sort())
const filtered = computed(() => filterPackages(store.activePackages, route.query))
const result = computed(() => paginate(filtered.value, route.query.page))
function change(key, value) {
  const query = { ...route.query }
  if (value) query[key] = String(value)
  else delete query[key]
  if (key !== 'page') delete query.page
  router.replace({ query })
}
</script>
<template>
  <main class="page-container">
    <h1>Explore travel packages</h1>
    <form class="trip-filters" @submit.prevent="change('q', $event.target.elements.search.value)">
      <label
        >Search<input
          name="search"
          :value="route.query.q || ''"
          placeholder="Destination or country"
          @change="change('q', $event.target.value)"
      /></label>
      <label
        >Category<select
          :value="route.query.category || ''"
          @change="change('category', $event.target.value)"
        >
          <option value="">All categories</option>
          <option v-for="c in categories" :key="c">{{ c }}</option>
        </select></label
      >
      <label
        >Maximum price (€)<input
          type="number"
          min="0"
          :value="route.query.maxPrice || ''"
          @change="change('maxPrice', $event.target.value)"
      /></label>
      <label
        >Maximum days<input
          type="number"
          min="1"
          :value="route.query.maxDays || ''"
          @change="change('maxDays', $event.target.value)"
      /></label>
      <label
        >Sort by<select
          :value="route.query.sort || ''"
          @change="change('sort', $event.target.value)"
        >
          <option value="">Recommended</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="duration">Shortest duration</option>
          <option value="title">Name</option>
        </select></label
      >
      <BaseButton type="submit" variant="primary">Apply search</BaseButton>
      <BaseButton @click="router.replace({ query: {} })">Clear filters</BaseButton>
    </form>
    <p aria-live="polite">{{ filtered.length }} trips found</p>
    <div class="ui-grid"><PackageCard v-for="pkg in result.items" :key="pkg.id" :pkg="pkg" /></div>
    <p v-if="!filtered.length">No matching trips. Try changing your filters.</p>
    <nav v-if="result.pages > 1" class="ui-actions section-heading" aria-label="Pagination">
      <BaseButton :disabled="result.page === 1" @click="change('page', result.page - 1)"
        >Previous</BaseButton
      ><span>Page {{ result.page }} of {{ result.pages }}</span
      ><BaseButton :disabled="result.page === result.pages" @click="change('page', result.page + 1)"
        >Next</BaseButton
      >
    </nav>
  </main>
</template>
