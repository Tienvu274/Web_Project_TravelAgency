<script setup>
import { computed } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import { filterPackages, paginate } from '../utils/packageFilters.js'
import AppIcon from '../components/AppIcon.vue'
import PackageListItem from '../components/PackageListItem.vue'
import BaseButton from '../components/BaseButton.vue'

const route = useRoute()
const router = useRouter()
const store = usePackageStore()
const categories = computed(() =>
  [...new Set(store.activePackages.map((pkg) => pkg.category))].filter(Boolean).sort(),
)
const filtered = computed(() => filterPackages(store.activePackages, route.query))
const result = computed(() => paginate(filtered.value, route.query.page))
const hasFilters = computed(() =>
  ['q', 'category', 'maxPrice', 'maxDays', 'sort'].some((key) => route.query[key]),
)
const label = (value) => value.charAt(0).toUpperCase() + value.slice(1)
function change(key, value) {
  const query = { ...route.query }
  if (value) query[key] = String(value)
  else delete query[key]
  if (key !== 'page') delete query.page
  router.replace({ query })
}
</script>
<template>
  <main class="page-container catalogue">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <RouterLink to="/">Home</RouterLink><span>/</span
      ><span aria-current="page">Travel packages</span>
    </nav>
    <header class="catalogue-head">
      <div>
        <h1>Find your next journey</h1>
        <p class="ui-muted">
          Compare places, prices and experiences. Your next adventure is closer than you think.
        </p>
      </div>
      <p class="result-count" aria-live="polite">
        {{ filtered.length }} {{ filtered.length === 1 ? 'trip' : 'trips' }} to explore
      </p>
    </header>
    <div class="catalogue-layout">
      <aside class="filter-panel" aria-label="Filter trips">
        <div class="filter-heading">
          <h2>Refine your trip</h2>
          <button type="button" :disabled="!hasFilters" @click="router.replace({ query: {} })">
            Reset
          </button>
        </div>
        <form @submit.prevent="change('q', $event.target.elements.search.value)">
          <label
            >Destination or keyword<input
              name="search"
              type="search"
              :value="route.query.q || ''"
              placeholder="Where would you like to go?"
              @change="change('q', $event.target.value)"
          /></label>
          <fieldset>
            <legend>Travel style</legend>
            <label class="radio-label"
              ><input
                type="radio"
                name="category"
                value=""
                :checked="!route.query.category"
                @change="change('category', '')"
              />All trips</label
            ><label v-for="category in categories" :key="category" class="radio-label"
              ><input
                type="radio"
                name="category"
                :value="category"
                :checked="route.query.category === category"
                @change="change('category', category)"
              />{{ label(category) }}</label
            >
          </fieldset>
          <label
            >Max price per adult (€)<input
              type="number"
              min="0"
              :value="route.query.maxPrice || ''"
              placeholder="Any budget"
              @change="change('maxPrice', $event.target.value)"
          /></label>
          <label
            >Maximum duration (days)<input
              type="number"
              min="1"
              :value="route.query.maxDays || ''"
              placeholder="Any duration"
              @change="change('maxDays', $event.target.value)"
          /></label>
          <BaseButton type="submit" variant="primary" full
            ><AppIcon name="search" :size="16" /> Apply search</BaseButton
          >
        </form>
      </aside>
      <section class="results" aria-label="Travel package results">
        <div class="results-toolbar">
          <p>All the details, side by side</p>
          <label
            ><AppIcon name="sliders" :size="16" /><span>Sort by</span
            ><select :value="route.query.sort || ''" @change="change('sort', $event.target.value)">
              <option value="">Recommended</option>
              <option value="price">Price, low to high</option>
              <option value="-price">Price, high to low</option>
              <option value="duration">Shortest duration</option>
              <option value="title">Name</option>
            </select></label
          >
        </div>
        <div class="result-list">
          <PackageListItem v-for="pkg in result.items" :key="pkg.id" :pkg="pkg" />
        </div>
        <div v-if="!filtered.length" class="empty">
          <AppIcon name="search" :size="30" />
          <h2>No trips match your search</h2>
          <p>Try another destination or a wider budget.</p>
          <BaseButton @click="router.replace({ query: {} })">Clear filters</BaseButton>
        </div>
        <nav v-if="result.pages > 1" class="pagination" aria-label="Pagination">
          <BaseButton :disabled="result.page === 1" @click="change('page', result.page - 1)"
            >Previous</BaseButton
          ><span>Page {{ result.page }} of {{ result.pages }}</span
          ><BaseButton
            :disabled="result.page === result.pages"
            @click="change('page', result.page + 1)"
            >Next</BaseButton
          >
        </nav>
      </section>
    </div>
  </main>
</template>
<style scoped>
.catalogue {
  padding-top: 20px;
}
.breadcrumbs {
  display: flex;
  gap: 10px;
  color: var(--muted);
  font-size: 12px;
  margin-bottom: 20px;
}
.catalogue-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  gap: 20px;
  margin-bottom: 26px;
}
.catalogue-head h1 {
  font-size: 30px;
  margin-bottom: 8px;
}
.catalogue-head p {
  font-size: 14px;
  margin: 0;
}
.result-count {
  white-space: nowrap;
  font-weight: 650;
  color: var(--primary);
}
.catalogue-layout {
  display: grid;
  grid-template-columns: 230px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}
.filter-panel {
  padding: 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  background: var(--surface);
}
.filter-heading {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 8px;
  border-bottom: 1px solid var(--border);
  padding-bottom: 18px;
  margin-bottom: 20px;
}
.filter-heading h2 {
  font-size: 17px;
  margin: 0;
}
.filter-heading button {
  background: transparent;
  border: 0;
  color: var(--primary);
  font-size: 12px;
}
.filter-panel form {
  display: grid;
  gap: 22px;
}
.filter-panel label {
  display: grid;
  gap: 8px;
  font-size: 12px;
  font-weight: 650;
}
.filter-panel input:not([type='radio']) {
  min-width: 0;
  width: 100%;
  border: 1px solid var(--border-strong);
  border-radius: 5px;
  background: var(--bg);
  color: var(--text);
  padding: 11px 10px;
  font-size: 13px;
}
fieldset {
  padding: 0;
  margin: 0;
  border: 0;
  display: grid;
  gap: 10px;
}
legend {
  font-size: 12px;
  font-weight: 750;
  margin-bottom: 14px;
}
.filter-panel .radio-label {
  display: flex;
  align-items: center;
  font-weight: 400;
  font-size: 13px;
}
.radio-label input {
  accent-color: var(--primary);
  margin: 0;
}
.results {
  min-width: 0;
}
.results-toolbar {
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  padding: 12px 16px;
  margin-bottom: 16px;
  border-radius: 8px;
  background: var(--soft);
}
.results-toolbar p {
  color: var(--muted);
  font-size: 12px;
  margin: 0;
}
.results-toolbar label {
  display: flex;
  gap: 8px;
  align-items: center;
  font-size: 12px;
}
.results-toolbar select {
  min-width: 0;
  padding: 6px;
  border: 0;
  background: var(--surface);
  color: var(--text);
  border-radius: 4px;
  font-size: 12px;
}
.result-list {
  display: grid;
  gap: 18px;
}
.empty {
  padding: 48px 20px;
  border: 1px solid var(--border);
  border-radius: 10px;
  text-align: center;
  background: var(--surface);
}
.empty > svg {
  margin-bottom: 16px;
  color: var(--muted);
}
.empty h2 {
  font-size: 22px;
}
.empty p {
  color: var(--muted);
}
.pagination {
  display: flex;
  justify-content: center;
  align-items: center;
  flex-wrap: wrap;
  gap: 16px;
  margin-top: 28px;
  font-size: 13px;
}
@media (max-width: 760px) {
  .catalogue-head {
    display: block;
  }
  .result-count {
    margin-top: 12px !important;
  }
  .catalogue-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .filter-panel {
    padding: 16px;
  }
  .filter-panel form {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 16px;
  }
  .filter-panel form > label:first-child,
  fieldset {
    grid-column: 1/-1;
  }
  fieldset {
    display: flex;
    flex-wrap: wrap;
    gap: 12px;
  }
  legend {
    margin-bottom: 10px;
  }
  .filter-panel .ui-button {
    grid-column: 1/-1;
  }
  .results-toolbar {
    flex-wrap: wrap;
  }
}
/* small phones: one filter per row, so placeholders like "Any duration" are not cut */
@media (max-width: 400px) {
  .filter-panel form {
    grid-template-columns: minmax(0, 1fr);
  }
}
</style>
