<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBookingStore } from '../stores/bookings.js'
import { usePackageStore } from '../stores/packages.js'
import { useWishlistStore } from '../stores/wishlist.js'
import { bookedSeats, todayISO } from '../utils/adminPackages.js'
import { packageImage } from '../utils/packageImages.js'
import AppIcon from '../components/AppIcon.vue'
import PackageReviews from '../components/PackageReviews.vue'
import BaseButton from '../components/BaseButton.vue'

const route = useRoute(),
  store = usePackageStore(),
  bookings = useBookingStore(),
  wishlist = useWishlistStore()

const pkg = computed(() => store.activePackages.find((p) => p.id === route.params.id))
const image = computed(() => (pkg.value ? packageImage(pkg.value, 1800) : ''))
const saved = computed(() => Boolean(pkg.value) && wishlist.ids.includes(pkg.value.id))
const departures = computed(() => {
  if (!pkg.value) return []
  const today = todayISO()
  return (pkg.value.departures ?? [])
    .filter((d) => typeof d?.date === 'string' && d.date > today)
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((d) => ({
      ...d,
      left: Math.max(
        0,
        (Number(d.seats) || 0) - bookedSeats(bookings.bookings, pkg.value.id, d.date),
      ),
    }))
})
const bookable = computed(() => departures.value.some((d) => d.left > 0))
const euro = (v) =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number(v) || 0)
const longDate = (iso) =>
  new Date(`${iso}T00:00:00`).toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  })
const label = (s) =>
  String(s ?? '')
    .charAt(0)
    .toUpperCase() + String(s ?? '').slice(1)
</script>

<template>
  <main class="page-container">
    <RouterLink to="/packages" class="back"
      ><AppIcon name="back" :size="16" /> All trips</RouterLink
    >
    <template v-if="pkg">
      <section class="cover" :style="image ? { '--cover': `url(${image})` } : {}">
        <div class="cover-text">
          <p class="cover-tag">
            <AppIcon name="pin" :size="14" /> {{ pkg.destination }}, {{ pkg.country }}
          </p>
          <h1>{{ pkg.title }}</h1>
          <p class="cover-meta">
            <span><AppIcon name="clock" :size="16" /> {{ pkg.durationDays }} days</span>
            <span><AppIcon name="mountain" :size="16" /> {{ label(pkg.category) }}</span>
          </p>
        </div>
      </section>

      <div class="detail-layout">
        <div class="detail-main">
          <section>
            <h2>About this trip</h2>
            <p class="lead">{{ pkg.description }}</p>
          </section>
          <section v-if="pkg.options?.length">
            <h2>Optional extras</h2>
            <ul class="extras">
              <li v-for="o in pkg.options" :key="o.id">
                <span class="extra-check"><AppIcon name="check" :size="15" /></span>
                <span>{{ o.label }}</span>
                <strong>{{ euro(o.price) }}{{ o.perPerson ? ' / person' : '' }}</strong>
              </li>
            </ul>
          </section>
          <PackageReviews :key="pkg.id" :package-id="pkg.id" />
        </div>

        <aside class="booking-card" aria-label="Book this trip">
          <p class="from ui-muted">From</p>
          <p class="price">
            <strong>{{ euro(pkg.pricePerAdult) }}</strong> <span class="ui-muted">/ adult</span>
          </p>
          <p v-if="pkg.childDiscount" class="ui-muted small">
            Children save {{ Math.round(pkg.childDiscount * 100) }} %
          </p>
          <h3>Upcoming departures</h3>
          <ul v-if="departures.length" class="departures">
            <li v-for="d in departures" :key="d.date">
              <span><AppIcon name="calendar" :size="15" /> {{ longDate(d.date) }}</span>
              <span :class="['seats', { low: d.left <= 5, full: !d.left }]">
                {{ d.left ? `${d.left} seats left` : 'Full' }}
              </span>
            </li>
          </ul>
          <p v-else class="ui-muted">No upcoming departures.</p>
          <RouterLink
            v-if="bookable"
            class="trip-link book"
            :to="{ name: 'book', params: { packageId: pkg.id } }"
            >Book this trip <AppIcon name="arrow" :size="16"
          /></RouterLink>
          <BaseButton full :aria-pressed="saved" @click="wishlist.toggle(pkg.id)">
            <AppIcon name="heart" :size="16" /> {{ saved ? 'Saved' : 'Save for later' }}
          </BaseButton>
        </aside>
      </div>
    </template>
    <div v-else class="missing">
      <h1>Package unavailable</h1>
      <RouterLink to="/packages" class="trip-link">Explore other trips</RouterLink>
    </div>
  </main>
</template>

<style scoped>
.back {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 14px;
  font-weight: 600;
}
.cover {
  display: flex;
  align-items: flex-end;
  min-height: clamp(300px, 46vh, 460px);
  padding: clamp(22px, 5vw, 48px);
  border-radius: var(--radius-lg);
  color: #fff;
  background:
    linear-gradient(0deg, rgb(20 33 26 / 78%) 0%, rgb(20 33 26 / 10%) 60%),
    var(--cover, none) center / cover,
    #2f4a3c;
}
.cover h1 {
  margin: 8px 0 12px;
  font-size: clamp(38px, 6vw, 68px);
  letter-spacing: -0.05em;
  color: #fff;
}
.cover-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  margin: 0;
  padding: 5px 12px;
  border-radius: 999px;
  background: rgb(255 255 255 / 18%);
  font-size: 13px;
  font-weight: 600;
}
.cover-meta {
  display: flex;
  flex-wrap: wrap;
  gap: 18px;
  margin: 0;
}
.cover-meta span {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 360px;
  gap: 36px;
  margin-top: 32px;
  align-items: start;
}
.detail-main {
  display: grid;
  gap: 32px;
}
.lead {
  font-size: 18px;
}
.extras {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 10px;
}
.extras li {
  display: grid;
  grid-template-columns: auto 1fr auto;
  align-items: center;
  gap: 12px;
  padding: 14px 16px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
}
.extra-check {
  display: grid;
  place-items: center;
  width: 28px;
  height: 28px;
  border-radius: 50%;
  background: var(--soft);
  color: var(--primary);
}
.booking-card {
  position: sticky;
  top: 20px;
  display: grid;
  gap: 12px;
  padding: 24px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  background: var(--surface);
  box-shadow: var(--shadow);
}
.booking-card p {
  margin: 0;
}
.from {
  font-size: 13px;
  text-transform: uppercase;
  letter-spacing: 0.08em;
}
.price strong {
  font-size: 32px;
  letter-spacing: -0.02em;
  color: var(--primary);
}
.small {
  font-size: 13px;
}
.booking-card h3 {
  margin: 10px 0 0;
}
.departures {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  gap: 8px;
}
.departures li {
  display: flex;
  justify-content: space-between;
  gap: 10px;
  padding: 10px 12px;
  border-radius: 8px;
  background: var(--bg);
  font-size: 14px;
}
.departures li span:first-child {
  display: inline-flex;
  align-items: center;
  gap: 6px;
}
.seats {
  color: var(--ok);
  font-weight: 700;
  white-space: nowrap;
}
.seats.low {
  color: var(--warn);
}
.seats.full {
  color: var(--danger);
}
.book {
  margin-top: 6px;
}
.missing {
  padding: 60px 0;
  text-align: center;
}
@media (max-width: 900px) {
  .detail-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .booking-card {
    position: static;
  }
}
</style>
