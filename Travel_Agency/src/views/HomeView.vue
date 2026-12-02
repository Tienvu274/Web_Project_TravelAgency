<script setup>
import { computed, ref } from 'vue'
import { useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import AppIcon from '../components/AppIcon.vue'
import PackageCard from '../components/PackageCard.vue'
import { HERO_PHOTO, unsplashUrl } from '../utils/packageImages.js'

const router = useRouter()
const packages = usePackageStore()
const q = ref('')
const category = ref('')

const featured = computed(() => packages.activePackages.filter((p) => p.featured))
const categories = computed(() =>
  [...new Set(packages.activePackages.map((p) => p.category))].filter(Boolean).sort(),
)
const heroStyle = { '--hero-image': `url(${unsplashUrl(HERO_PHOTO.id, 2000)})` }
const label = (s) => s.charAt(0).toUpperCase() + s.slice(1)

function search() {
  const query = {}
  if (q.value.trim()) query.q = q.value.trim()
  if (category.value) query.category = category.value
  router.push({ name: 'packages', query })
}

const promises = [
  {
    icon: 'users',
    title: 'Small groups',
    text: 'Trips designed for a few travellers, never a crowd.',
  },
  {
    icon: 'calendar',
    title: 'Flexible plans',
    text: 'Full refund when you cancel more than 30 days ahead.',
  },
  {
    icon: 'shield',
    title: 'Booked in minutes',
    text: 'Pick a date, add options and pay in four simple steps.',
  },
]
</script>

<template>
  <main class="page-container home">
    <section class="hero" :style="heroStyle">
      <div class="hero-content">
        <p class="kicker"><AppIcon name="compass" :size="15" /> Small-group journeys</p>
        <h1>Find your next <em>adventure.</em></h1>
        <p class="hero-sub">
          Curated trips worth the journey, from city escapes to high mountains.
        </p>
      </div>
      <p class="photo-tag"><AppIcon name="pin" :size="14" /> {{ HERO_PHOTO.caption }}</p>
    </section>

    <form class="search-bar" role="search" @submit.prevent="search">
      <label class="search-field">
        <AppIcon name="pin" :size="20" />
        <span>
          <span class="field-label">Destination</span>
          <input v-model="q" type="search" placeholder="Where to?" />
        </span>
      </label>
      <label class="search-field">
        <AppIcon name="mountain" :size="20" />
        <span>
          <span class="field-label">Travel style</span>
          <select v-model="category">
            <option value="">All styles</option>
            <option v-for="c in categories" :key="c" :value="c">{{ label(c) }}</option>
          </select>
        </span>
      </label>
      <button type="submit" class="search-button"><AppIcon name="search" /> Find trips</button>
    </form>

    <section class="featured">
      <div class="section-head">
        <div>
          <h2>Your next adventure</h2>
          <p class="ui-muted">Our favourite trips of the season, hand-picked by the team.</p>
        </div>
        <RouterLink to="/packages" class="see-all"
          >See all trips <AppIcon name="arrow"
        /></RouterLink>
      </div>
      <nav class="chips" aria-label="Travel styles">
        <RouterLink :to="{ name: 'packages' }" class="chip is-active">All trips</RouterLink>
        <RouterLink
          v-for="c in categories"
          :key="c"
          :to="{ name: 'packages', query: { category: c } }"
          class="chip"
          >{{ label(c) }}</RouterLink
        >
      </nav>
      <div class="trip-grid">
        <PackageCard v-for="pkg in featured" :key="pkg.id" :pkg="pkg" />
      </div>
      <p v-if="!featured.length" class="ui-muted">No featured trips currently.</p>
    </section>

    <section class="promises" aria-label="Why travel with us">
      <article v-for="item in promises" :key="item.title">
        <span class="promise-icon"><AppIcon :name="item.icon" :size="20" /></span>
        <h3>{{ item.title }}</h3>
        <p class="ui-muted">{{ item.text }}</p>
      </article>
    </section>
  </main>
</template>

<style scoped>
.home {
  padding-top: 0;
}
.hero {
  position: relative;
  min-height: clamp(420px, 62vh, 560px);
  display: flex;
  align-items: center;
  padding: clamp(28px, 7vw, 88px);
  padding-bottom: 110px;
  border-radius: var(--radius-lg);
  overflow: hidden;
  color: #fff;
  background:
    linear-gradient(
      90deg,
      rgb(20 33 26 / 72%) 0%,
      rgb(20 33 26 / 30%) 55%,
      rgb(20 33 26 / 5%) 100%
    ),
    var(--hero-image) center / cover,
    #2f4a3c;
}
.hero-content {
  max-width: 620px;
}
.kicker {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 6px 14px;
  border: 1px solid rgb(255 255 255 / 45%);
  border-radius: 999px;
  font-size: 12px;
  font-weight: 700;
  letter-spacing: 0.08em;
  text-transform: uppercase;
}
.hero h1 {
  margin: 18px 0 16px;
  font-size: clamp(48px, 8vw, 96px);
  line-height: 0.95;
  letter-spacing: -0.05em;
  color: #fff;
}
.hero h1 em {
  display: block;
  font-style: italic;
  color: var(--accent);
}
.hero-sub {
  font-size: 18px;
  margin: 0;
  max-width: 440px;
}
.photo-tag {
  position: absolute;
  right: 24px;
  top: 22px;
  margin: 0;
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgb(20 33 26 / 55%);
  font-size: 13px;
}
.search-bar {
  position: relative;
  z-index: 1;
  display: grid;
  grid-template-columns: minmax(0, 1.3fr) minmax(0, 1fr) auto;
  gap: 8px;
  align-items: center;
  width: min(1060px, calc(100% - 48px));
  margin: -48px auto 0;
  padding: 12px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
}
.search-field {
  display: flex;
  align-items: center;
  gap: 14px;
  padding: 6px 16px;
  color: var(--primary);
}
.search-field + .search-field {
  border-left: 1px solid var(--border);
}
.search-field > span {
  display: grid;
  flex: 1;
  min-width: 0;
}
.field-label {
  font-size: 14px;
  font-weight: 700;
  color: var(--text);
}
.search-field input,
.search-field select {
  width: 100%;
  border: 0;
  padding: 2px 0;
  background: transparent;
  color: var(--muted);
}
.search-field input:focus,
.search-field select:focus {
  outline: none;
  color: var(--text);
}
.search-field:focus-within {
  border-radius: 8px;
  box-shadow: 0 0 0 2px var(--primary);
}
.search-button {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  height: 52px;
  padding: 0 24px;
  border: 0;
  border-radius: 8px;
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 700;
}
.search-button:hover {
  background: var(--primary-hover);
}
.featured {
  margin-top: 64px;
}
.section-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: end;
  gap: 16px;
}
.section-head h2 {
  margin: 0 0 6px;
  font-size: clamp(32px, 4.5vw, 52px);
  letter-spacing: -0.05em;
}
.section-head p {
  margin: 0;
  font-size: 17px;
}
.see-all {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  font-weight: 700;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 26px 0 22px;
}
.promises {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 20px;
  margin-top: 64px;
  padding: 32px;
  border-radius: var(--radius-lg);
  background: var(--soft);
}
.promises h3 {
  margin: 12px 0 4px;
  font-size: 20px;
}
.promises p {
  margin: 0;
}
.promise-icon {
  display: grid;
  place-items: center;
  width: 42px;
  height: 42px;
  border-radius: 50%;
  background: var(--surface);
  color: var(--primary);
}
@media (max-width: 760px) {
  .hero {
    padding-bottom: 90px;
  }
  .search-bar {
    grid-template-columns: minmax(0, 1fr);
    width: calc(100% - 24px);
  }
  .search-field + .search-field {
    border-left: 0;
    border-top: 1px solid var(--border);
    padding-top: 12px;
  }
  .search-button {
    justify-content: center;
  }
  .promises {
    grid-template-columns: minmax(0, 1fr);
    padding: 24px;
  }
}
</style>
