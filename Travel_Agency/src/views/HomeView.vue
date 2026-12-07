<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import AppIcon from '../components/AppIcon.vue'
import PackageCard from '../components/PackageCard.vue'
import { HERO_PHOTO, unsplashUrl, packageImage } from '../utils/packageImages.js'

const router = useRouter()
const packages = usePackageStore()
const q = ref('')
const category = ref('')
const maxPrice = ref('')
const maxDays = ref('')
const featured = computed(() => packages.activePackages.filter((pkg) => pkg.featured))
const categories = computed(() =>
  [...new Set(packages.activePackages.map((pkg) => pkg.category))].filter(Boolean).sort(),
)
const destinations = computed(() =>
  [...new Set(packages.activePackages.map((pkg) => pkg.destination))]
    .map((name) => {
      const trips = packages.activePackages.filter((pkg) => pkg.destination === name)
      return {
        name,
        count: trips.length,
        image: packageImage(trips[0], 500),
        country: trips[0].country,
      }
    })
    .slice(0, 6),
)
const heroStyle = { '--hero-image': `url(${unsplashUrl(HERO_PHOTO.id, 1800)})` }
const label = (value) => value.charAt(0).toUpperCase() + value.slice(1)

function search() {
  const query = {}
  if (q.value.trim()) query.q = q.value.trim()
  if (category.value) query.category = category.value
  if (maxPrice.value) query.maxPrice = String(maxPrice.value)
  if (maxDays.value) query.maxDays = String(maxDays.value)
  router.push({ name: 'packages', query })
}
</script>

<template>
  <main>
    <section class="search-hero" :style="heroStyle">
      <p class="hero-eyebrow">Small groups. More to discover.</p>
      <h1>Your next journey starts here</h1>
      <p>Find a place you love, then make the trip your own.</p>
    </section>

    <form class="journey-search" role="search" @submit.prevent="search">
      <div class="travel-tabs" role="group" aria-label="Travel style">
        <button type="button" :aria-pressed="!category" @click="category = ''">
          <AppIcon name="compass" /> All trips
        </button>
        <button
          v-for="style in categories"
          :key="style"
          type="button"
          :aria-pressed="category === style"
          @click="category = style"
        >
          {{ label(style) }}
        </button>
      </div>
      <label class="destination-search"
        ><AppIcon name="search" :size="24" /><span
          ><span class="field-label">Where would you like to go?</span
          ><input v-model="q" type="search" placeholder="Destination, country or trip name" /></span
      ></label>
      <div class="search-options">
        <label
          ><AppIcon name="ticket" /><span
            ><span class="field-label">Your budget per adult</span
            ><input v-model="maxPrice" type="number" min="0" placeholder="Any budget (€)" /></span
        ></label>
        <label
          ><AppIcon name="clock" /><span
            ><span class="field-label">Time to explore</span
            ><select v-model="maxDays">
              <option value="">Any duration</option>
              <option value="4">Up to 4 days</option>
              <option value="7">Up to 7 days</option>
              <option value="10">Up to 10 days</option>
            </select></span
          ></label
        >
      </div>
      <button class="find-button" type="submit">Find my next trip <AppIcon name="arrow" /></button>
    </form>

    <section class="page-container destinations">
      <div class="section-head">
        <div>
          <p class="eyebrow">Somewhere new awaits</p>
          <h2>Explore by destination</h2>
        </div>
        <RouterLink to="/packages">All destinations <AppIcon name="arrow" :size="16" /></RouterLink>
      </div>
      <div class="destination-grid">
        <RouterLink
          v-for="destination in destinations"
          :key="destination.name"
          :to="{ name: 'packages', query: { q: destination.name } }"
          class="destination-card"
        >
          <img
            v-if="destination.image"
            :src="destination.image"
            :alt="`${destination.name}, ${destination.country}`"
            loading="lazy"
          />
          <h3>{{ destination.name }}</h3>
          <p>
            {{ destination.country }}
            <span>· {{ destination.count }} {{ destination.count === 1 ? 'trip' : 'trips' }}</span>
          </p>
        </RouterLink>
      </div>
    </section>

    <section class="page-container featured">
      <div class="section-head">
        <div>
          <p class="eyebrow">A few favourites</p>
          <h2>Journeys to look forward to</h2>
        </div>
        <RouterLink to="/packages">View all trips <AppIcon name="arrow" :size="16" /></RouterLink>
      </div>
      <div class="trip-grid"><PackageCard v-for="pkg in featured" :key="pkg.id" :pkg="pkg" /></div>
      <p v-if="!featured.length" class="ui-muted">
        No featured trips currently. <RouterLink to="/packages">Explore the catalogue</RouterLink>
      </p>
    </section>
    <section class="page-container travel-benefits" aria-label="Why travel with us">
      <article>
        <AppIcon name="users" :size="26" />
        <div>
          <h3>Room to explore</h3>
          <p>Small-group journeys with time for your own discoveries.</p>
        </div>
      </article>
      <article>
        <AppIcon name="calendar" :size="26" />
        <div>
          <h3>Plan with confidence</h3>
          <p>See available dates, remaining seats and cancellation terms.</p>
        </div>
      </article>
      <article>
        <AppIcon name="ticket" :size="26" />
        <div>
          <h3>Everything in one place</h3>
          <p>Save favourite trips and manage your bookings from your account.</p>
        </div>
      </article>
    </section>
  </main>
</template>

<style scoped>
.search-hero {
  min-height: 310px;
  padding: 38px 20px 116px;
  text-align: center;
  color: #fff;
  background:
    linear-gradient(90deg, #102d43d9, #102d4390),
    var(--hero-image) center 46% / cover,
    #142b3b;
}
.hero-eyebrow {
  color: #f3bf4f;
  font-size: 12px;
  font-weight: 750;
  letter-spacing: 0.13em;
  text-transform: uppercase;
  margin-bottom: 12px;
}
.search-hero h1 {
  font-size: clamp(28px, 3vw, 42px);
  margin-bottom: 12px;
}
.search-hero > p:last-child {
  color: #e4edf4;
  margin: 0;
}
.journey-search {
  position: relative;
  width: min(940px, calc(100% - 32px));
  margin: -94px auto 0;
  padding: 0 32px 32px;
  border: 1px solid var(--border);
  border-top: 4px solid #f3bf4f;
  border-radius: 12px;
  background: var(--surface);
  box-shadow: var(--shadow);
}
.travel-tabs {
  display: flex;
  justify-content: center;
  gap: 4px;
  overflow-x: auto;
  margin: 0 0 24px;
  border-bottom: 1px solid var(--border);
}
.travel-tabs button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  flex-shrink: 0;
  padding: 18px 20px;
  border: 0;
  border-bottom: 3px solid transparent;
  background: transparent;
  color: var(--muted);
  font-weight: 650;
}
.travel-tabs button[aria-pressed='true'] {
  color: var(--primary);
  border-bottom-color: var(--primary);
}
.destination-search,
.search-options label {
  display: flex;
  align-items: center;
  gap: 16px;
  padding: 14px 18px;
  border: 1px solid var(--border-strong);
  border-radius: 6px;
  color: var(--primary);
}
.destination-search > span,
.search-options label > span {
  display: grid;
  min-width: 0;
  flex: 1;
}
.field-label {
  color: var(--muted);
  font-size: 12px;
}
.journey-search input,
.journey-search select {
  width: 100%;
  min-width: 0;
  border: 0;
  padding: 3px 0;
  color: var(--text);
  background: transparent;
  font-size: 16px;
}
.search-options {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 14px;
  margin-top: 14px;
}
.find-button {
  display: flex;
  justify-content: center;
  align-items: center;
  gap: 20px;
  width: min(400px, 100%);
  margin: 24px auto -56px;
  padding: 17px 24px;
  border: 0;
  border-radius: 6px;
  background: var(--primary);
  color: var(--on-primary);
  font-size: 17px;
  font-weight: 750;
  box-shadow: var(--shadow);
}
.find-button:hover {
  background: var(--primary-hover);
}
.destinations {
  padding-top: 72px;
}
.section-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: 16px;
  margin-bottom: 24px;
}
.section-head h2 {
  margin: 0;
  font-size: 28px;
}
.section-head .eyebrow {
  margin-bottom: 8px;
}
.section-head > a {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  font-weight: 650;
}
.destination-grid {
  display: grid;
  grid-template-columns: repeat(6, minmax(0, 1fr));
  gap: 20px;
}
.destination-card {
  min-width: 0;
  color: var(--text);
  text-align: center;
}
.destination-card img {
  width: 100%;
  aspect-ratio: 1;
  object-fit: cover;
  border-radius: 10px;
  transition: transform 0.2s;
}
.destination-card:hover img {
  transform: translateY(-3px);
}
.destination-card h3 {
  font-size: 16px;
  margin: 14px 0 4px;
}
.destination-card p {
  color: var(--muted);
  font-size: 12px;
  margin: 0;
}
.destination-card span {
  white-space: nowrap;
}
.featured {
  padding-top: 20px;
}
.travel-benefits {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 32px;
  padding-bottom: 60px;
}
.travel-benefits article {
  display: flex;
  gap: 16px;
  padding-top: 24px;
  border-top: 1px solid var(--border);
  color: var(--primary);
}
.travel-benefits h3 {
  font-size: 16px;
  color: var(--text);
}
.travel-benefits p {
  margin: 0;
  font-size: 14px;
  color: var(--muted);
}
@media (max-width: 900px) {
  .destination-grid {
    grid-template-columns: repeat(3, minmax(0, 1fr));
  }
  .travel-tabs button {
    padding: 16px 14px;
  }
}
@media (max-width: 600px) {
  .search-hero {
    min-height: 290px;
  }
  .journey-search {
    padding: 0 18px 28px;
  }
  .travel-tabs {
    justify-content: start;
    margin-bottom: 18px;
  }
  .search-options {
    grid-template-columns: 1fr;
  }
  .destination-search,
  .search-options label {
    padding: 12px;
  }
  .find-button {
    margin-bottom: -52px;
  }
  .destinations {
    padding-top: 62px;
  }
  .destination-grid {
    gap: 16px 12px;
  }
  .destination-card h3 {
    font-size: 14px;
  }
  .destination-card p span {
    display: block;
  }
  .section-head h2 {
    font-size: 24px;
  }
  .travel-benefits {
    grid-template-columns: 1fr;
    gap: 0;
  }
}
</style>
