<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import { filterPackages, paginate } from '../utils/packageFilters.js'
import AppIcon from '../components/AppIcon.vue'
import PackageCard from '../components/PackageCard.vue'
import BaseButton from '../components/BaseButton.vue'

const route = useRoute(),
  router = useRouter(),
  store = usePackageStore()
const categories = computed(() => [...new Set(store.activePackages.map((p) => p.category))].sort())
const filtered = computed(() => filterPackages(store.activePackages, route.query))
const result = computed(() => paginate(filtered.value, route.query.page))
const hasFilters = computed(() =>
  ['q', 'category', 'maxPrice', 'maxDays', 'sort'].some((key) => route.query[key]),
)
const label = (s) => s.charAt(0).toUpperCase() + s.slice(1)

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
    <header class="catalogue-head page-intro">
      <p class="eyebrow">Find your next journey</p>
      <h1>Explore travel packages</h1>
      <p class="ui-muted">Travel in small groups, with time to explore at your own pace.</p>
    </header>

    <div class="chips-row">
      <div class="chips" role="group" aria-label="Travel style">
        <button
          type="button"
          class="chip"
          :aria-pressed="!route.query.category"
          @click="change('category', '')"
        >
          All trips
        </button>
        <button
          v-for="c in categories"
          :key="c"
          type="button"
          class="chip"
          :aria-pressed="route.query.category === c"
          @click="change('category', c)"
        >
          {{ label(c) }}
        </button>
      </div>
      <label class="sort">
        <AppIcon name="sliders" />
        <span class="sr-only">Sort by</span>
        <select :value="route.query.sort || ''" @change="change('sort', $event.target.value)">
          <option value="">Recommended</option>
          <option value="price">Price: low to high</option>
          <option value="-price">Price: high to low</option>
          <option value="duration">Shortest duration</option>
          <option value="title">Name</option>
        </select>
      </label>
    </div>

    <form class="filter-bar" @submit.prevent="change('q', $event.target.elements.search.value)">
      <label
        >Search<input
          type="search"
          name="search"
          :value="route.query.q || ''"
          placeholder="Destination or country"
          @change="change('q', $event.target.value)"
      /></label>
      <label
        >Max price per adult (€)<input
          type="number"
          min="0"
          :value="route.query.maxPrice || ''"
          @change="change('maxPrice', $event.target.value)"
      /></label>
      <label
        >Max days<input
          type="number"
          min="1"
          :value="route.query.maxDays || ''"
          @change="change('maxDays', $event.target.value)"
      /></label>
      <BaseButton type="submit" variant="primary">Apply search</BaseButton>
      <BaseButton :disabled="!hasFilters" @click="router.replace({ query: {} })"
        >Clear filters</BaseButton
      >
    </form>

    <p class="count ui-muted" aria-live="polite">
      {{ filtered.length }} trip{{ filtered.length === 1 ? '' : 's' }}
    </p>
    <div class="trip-grid">
      <PackageCard v-for="pkg in result.items" :key="pkg.id" :pkg="pkg" />
    </div>
    <div v-if="!filtered.length" class="empty">
      <p>No matching trips. Try changing your filters.</p>
      <BaseButton @click="router.replace({ query: {} })">Show all trips</BaseButton>
    </div>
    <nav v-if="result.pages > 1" class="pagination" aria-label="Pagination">
      <BaseButton :disabled="result.page === 1" @click="change('page', result.page - 1)"
        >Previous</BaseButton
      >
      <span>Page {{ result.page }} of {{ result.pages }}</span>
      <BaseButton :disabled="result.page === result.pages" @click="change('page', result.page + 1)"
        >Next</BaseButton
      >
    </nav>
  </main>
</template>

<style scoped>
.catalogue-head h1 {
  margin: 12px 0 6px;
  font-size: clamp(36px, 5vw, 56px);
  letter-spacing: -0.05em;
}
.catalogue-head p {
  font-size: 17px;
}
.chips-row {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 14px;
  margin: 18px 0;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}
.sort {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 0 4px 0 14px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--surface);
  color: var(--primary);
}
.sort select {
  border: 0;
  padding: 10px 8px;
  background: transparent;
  color: var(--text);
  font-weight: 600;
}
.filter-bar {
  display: grid;
  grid-template-columns: minmax(0, 2fr) repeat(2, minmax(0, 1fr)) auto auto;
  gap: 12px;
  align-items: end;
  padding: 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}
.filter-bar label {
  display: grid;
  gap: 5px;
  font-size: 13px;
  font-weight: 600;
}
.filter-bar input {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: var(--bg);
  color: var(--text);
}
.count {
  text-align: right;
  margin: 18px 0 12px;
}
.empty {
  padding: 40px;
  text-align: center;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
}
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 16px;
  margin-top: 32px;
}
.sr-only {
  position: absolute;
  width: 1px;
  height: 1px;
  overflow: hidden;
  clip: rect(0 0 0 0);
  white-space: nowrap;
}
@media (max-width: 760px) {
  .filter-bar {
    grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
  }
  .filter-bar label:first-child {
    grid-column: 1 / -1;
  }
  .filter-bar .ui-button {
    min-height: 44px;
  }
}
</style>
