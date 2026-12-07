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
  <main class="home">
    <section class="hero" :style="heroStyle">
      <div class="hero-content page-container">
        <p class="kicker">Go somewhere that stays with you</p>
        <h1>A world to explore.<br /><em>A journey of your own.</em></h1>
        <p class="hero-sub">
          From quiet mountain trails to cities full of life. Find a small-group trip that feels like
          you.
        </p>
        <RouterLink to="/packages" class="hero-link"
          >Explore destinations <AppIcon name="arrow"
        /></RouterLink>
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

    <section class="featured page-container">
      <div class="section-head">
        <div>
          <p class="eyebrow">Places worth discovering</p>
          <h2>Where will you go next?</h2>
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

    <section class="promises page-container" aria-label="Why travel with us">
      <article v-for="item in promises" :key="item.title">
        <span class="promise-icon"><AppIcon :name="item.icon" :size="20" /></span>
        <h3>{{ item.title }}</h3>
        <p class="ui-muted">{{ item.text }}</p>
      </article>
    </section>
  </main>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 560px;
  display: flex;
  align-items: center;
  padding: 40px 0 90px;
  color: #fff;
  background:
    linear-gradient(90deg, rgb(9 29 44 / 87%), rgb(9 29 44 / 25%)),
    var(--hero-image) center 55% / cover,
    #142b3b;
}
.hero-content {
  padding-top: 30px;
  padding-bottom: 30px;
}
.kicker {
  font-size: 12px;
  text-transform: uppercase;
  font-weight: 700;
  letter-spacing: 0.16em;
  color: #f3bf4f;
  margin-bottom: 22px;
}
.hero h1 {
  font-size: clamp(38px, 5.2vw, 72px);
  max-width: 860px;
  line-height: 1.07;
  letter-spacing: -0.045em;
  margin-bottom: 24px;
}
.hero h1 em {
  font-style: normal;
  color: #f3bf4f;
}
.hero-sub {
  max-width: 470px;
  font-size: 17px;
  color: #e3edf3;
  line-height: 1.8;
  margin-bottom: 28px;
}
.hero-link {
  display: inline-flex;
  gap: 18px;
  align-items: center;
  padding: 14px 22px;
  background: #f3bf4f;
  color: #142b3b;
  font-weight: 750;
  border-radius: 4px;
}
.hero-link:hover {
  background: #ffd278;
  text-decoration: none;
}
.photo-tag {
  position: absolute;
  right: 24px;
  bottom: 22px;
  display: flex;
  gap: 6px;
  align-items: center;
  margin: 0;
  font-size: 12px;
  color: #fff;
}
.search-bar {
  position: relative;
  display: grid;
  grid-template-columns: 1.3fr 1fr auto;
  align-items: center;
  gap: 18px;
  width: min(1100px, calc(100% - 48px));
  margin: -42px auto 0;
  padding: 20px 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 6px;
  box-shadow: var(--shadow);
}
.search-field {
  display: flex;
  align-items: center;
  gap: 14px;
  color: var(--primary);
}
.search-field + .search-field {
  border-left: 1px solid var(--border);
  padding-left: 24px;
}
.search-field > span {
  display: grid;
  min-width: 0;
  width: 100%;
}
.field-label {
  color: var(--text);
  font-weight: 750;
  font-size: 13px;
}
.search-field input,
.search-field select {
  width: 100%;
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 4px 0;
}
.search-button {
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 16px 24px;
  border: 0;
  border-radius: 4px;
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 700;
}
.featured {
  padding-top: 74px;
  padding-bottom: 60px;
}
.section-head {
  display: flex;
  justify-content: space-between;
  align-items: end;
  flex-wrap: wrap;
  gap: 20px;
}
.section-head h2 {
  font-size: clamp(28px, 3.5vw, 42px);
  margin-bottom: 12px;
}
.section-head p {
  margin-bottom: 10px;
}
.see-all {
  display: flex;
  align-items: center;
  gap: 10px;
  font-weight: 700;
}
.chips {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  margin: 26px 0;
}
.promises {
  display: grid;
  grid-template-columns: repeat(3, minmax(0, 1fr));
  gap: 36px;
  border-top: 1px solid var(--border);
  padding-top: 36px;
  padding-bottom: 64px;
}
.promises article {
  display: grid;
  grid-template-columns: 46px 1fr;
  column-gap: 16px;
  align-content: start;
}
.promises h3 {
  font-size: 18px;
  margin: 0 0 8px;
}
.promises p {
  grid-column: 2;
  margin: 0;
  font-size: 14px;
}
.promise-icon {
  grid-row: 1/3;
  width: 46px;
  height: 46px;
  display: grid;
  place-items: center;
  background: var(--soft);
  color: var(--primary);
  border-radius: 4px;
}
@media (max-width: 760px) {
  .hero {
    min-height: 540px;
    padding-top: 24px;
  }
  .hero h1 {
    font-size: clamp(36px, 7vw, 52px);
  }
  .search-bar {
    grid-template-columns: 1fr;
    margin-top: -38px;
    gap: 16px;
    padding: 20px;
  }
  .search-field + .search-field {
    padding-left: 0;
    border-left: 0;
    border-top: 1px solid var(--border);
    padding-top: 12px;
  }
  .promises {
    grid-template-columns: 1fr;
    gap: 26px;
  }
  .featured {
    padding-top: 48px;
  }
}
</style>
