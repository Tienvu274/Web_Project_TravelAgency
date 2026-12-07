<script setup>
import { computed } from 'vue'
import { useRoute } from 'vue-router'
import { useBookingStore } from '../stores/bookings.js'
import { usePackageStore } from '../stores/packages.js'
import { useWishlistStore } from '../stores/wishlist.js'
import { bookedSeats, todayISO } from '../utils/adminPackages.js'
import { packageGallery } from '../utils/packageImages.js'
import { useReviewStore } from '../stores/reviews.js'
import PackageGallery from '../components/PackageGallery.vue'
import AppIcon from '../components/AppIcon.vue'
import PackageReviews from '../components/PackageReviews.vue'
import BaseButton from '../components/BaseButton.vue'

const route = useRoute(),
  store = usePackageStore(),
  bookings = useBookingStore(),
  wishlist = useWishlistStore()

const pkg = computed(() => store.activePackages.find((p) => p.id === route.params.id))
const images = computed(() => (pkg.value ? packageGallery(pkg.value) : []))
const reviews = useReviewStore()
const reviewList = computed(() => (pkg.value ? reviews.forPackage(pkg.value.id) : []))
const rating = computed(() =>
  reviewList.value.length
    ? (
        reviewList.value.reduce((sum, review) => sum + Number(review.rating), 0) /
        reviewList.value.length
      ).toFixed(1)
    : '',
)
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
  <main class="page-container trip-detail">
    <nav class="breadcrumbs" aria-label="Breadcrumb">
      <RouterLink to="/">Home</RouterLink><span>/</span
      ><RouterLink to="/packages">Travel packages</RouterLink
      ><template v-if="pkg"
        ><span>/</span><span aria-current="page">{{ pkg.destination }}</span></template
      >
    </nav>
    <template v-if="pkg">
      <PackageGallery :key="pkg.id" :images="images" :destination="pkg.destination" />
      <section class="trip-overview">
        <header class="trip-heading">
          <div>
            <p class="eyebrow">{{ label(pkg.category) }} journeys</p>
            <h1>{{ pkg.title }}</h1>
            <p class="location">
              <AppIcon name="pin" :size="16" /> {{ pkg.destination }}, {{ pkg.country }}
              <span>· {{ pkg.durationDays }} days</span>
            </p>
          </div>
          <div class="heading-price">
            <span>Full trip, from</span>
            <p>
              <strong>{{ euro(pkg.pricePerAdult) }}</strong> / adult
            </p>
            <a href="#departures" class="trip-link"
              >Choose a departure <AppIcon name="arrow" :size="16"
            /></a>
          </div>
        </header>
        <div class="overview-grid">
          <section class="overview-card reviews-preview">
            <div class="overview-title">
              <h2>Traveler impressions</h2>
              <a href="#reviews">Read reviews</a>
            </div>
            <template v-if="reviewList.length"
              ><p class="review-score">
                <strong>{{ rating }}</strong> / 5
                <span
                  >from {{ reviewList.length }}
                  {{ reviewList.length === 1 ? 'review' : 'reviews' }}</span
                >
              </p>
              <blockquote>{{ reviewList[0].comment }}</blockquote></template
            >
            <p v-else class="ui-muted">
              No reviews yet. Discover this journey and share your experience after your trip.
            </p>
          </section>
          <section class="overview-card">
            <div class="overview-title"><h2>A little more about the trip</h2></div>
            <p class="trip-description">{{ pkg.description }}</p>
            <div class="overview-facts">
              <span><AppIcon name="clock" /> {{ pkg.durationDays }} days to explore</span
              ><span><AppIcon name="mountain" /> {{ label(pkg.category) }} experiences</span>
            </div>
          </section>
          <section class="overview-card">
            <div class="overview-title">
              <h2>Make it your own</h2>
              <a href="#extras">See extras</a>
            </div>
            <p class="ui-muted">Add optional services during booking.</p>
            <ul class="option-highlights">
              <li v-for="option in pkg.options" :key="option.id">
                <AppIcon name="check" :size="16" />{{ option.label }}
              </li>
            </ul>
            <p v-if="pkg.childDiscount" class="child-offer">
              Children save {{ Math.round(pkg.childDiscount * 100) }}% on the base fare.
            </p>
          </section>
        </div>
      </section>

      <div class="detail-layout">
        <div class="detail-main">
          <section id="extras" class="trip-panel">
            <h2>Optional extras</h2>
            <p class="ui-muted">Choose the services that suit your journey at the next step.</p>
            <ul v-if="pkg.options?.length" class="extras">
              <li v-for="option in pkg.options" :key="option.id">
                <span class="extra-icon"><AppIcon name="check" :size="18" /></span
                ><span
                  >{{ option.label
                  }}<small>{{
                    option.perPerson ? 'Charged per traveler' : 'One price for the booking'
                  }}</small></span
                ><strong>{{ euro(option.price) }}{{ option.perPerson ? ' / person' : '' }}</strong>
              </li>
            </ul>
            <p v-else class="ui-muted">There are no optional extras for this trip.</p>
          </section>
          <section class="trip-panel">
            <h2>Booking and cancellation</h2>
            <div class="policy-grid">
              <div>
                <AppIcon name="users" />
                <h3>Your travel party</h3>
                <p>
                  One to nine travelers, including at least one adult. Names are collected at
                  booking.
                </p>
              </div>
              <div>
                <AppIcon name="calendar" />
                <h3>Plans can change</h3>
                <p>
                  Cancel before departure. Refunds are 100% more than 30 days ahead, 50% from 7 to
                  30 days, and 0% within 7 days.
                </p>
              </div>
            </div>
          </section>
          <div id="reviews"><PackageReviews :key="pkg.id" :package-id="pkg.id" /></div>
        </div>
        <aside id="departures" class="booking-card" aria-label="Book this trip">
          <div class="booking-card-heading">
            <AppIcon name="calendar" />
            <h2>Choose your departure</h2>
          </div>
          <p class="ui-muted">Availability for {{ pkg.title }}</p>
          <ul v-if="departures.length" class="departures">
            <li v-for="departure in departures" :key="departure.date">
              <span>{{ longDate(departure.date) }}</span><span
                :class="['seats', { low: departure.left <= 5, full: !departure.left }]"
                >{{ departure.left ? `${departure.left} seats left` : 'Full' }}</span
              >
            </li>
          </ul>
          <p v-else class="ui-muted">No upcoming departures.</p>
          <div class="booking-price">
            <span>From, per adult</span><strong>{{ euro(pkg.pricePerAdult) }}</strong>
          </div>
          <RouterLink
            v-if="bookable"
            class="trip-link book"
            :to="{ name: 'book', params: { packageId: pkg.id } }"
            >Book this trip <AppIcon name="arrow" :size="16"
          /></RouterLink>
          <p v-else class="ui-muted">This trip currently has no available seats.</p>
          <BaseButton full :aria-pressed="saved" @click="wishlist.toggle(pkg.id)"
            ><AppIcon name="heart" :size="16" />{{
              saved ? 'Saved to your wishlist' : 'Save for later'
            }}</BaseButton
          >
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
.trip-detail {
  padding-top: 20px;
}
.breadcrumbs {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  font-size: 12px;
  margin-bottom: 18px;
  color: var(--muted);
}
.trip-overview {
  padding: 28px;
  margin-top: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 12px;
}
.trip-heading {
  display: flex;
  justify-content: space-between;
  gap: 24px;
  padding-bottom: 24px;
}
.trip-heading .eyebrow {
  margin: 0 0 10px;
}
.trip-heading h1 {
  font-size: 32px;
  margin-bottom: 10px;
}
.location {
  display: flex;
  flex-wrap: wrap;
  gap: 6px;
  align-items: center;
  color: var(--muted);
  font-size: 13px;
  margin: 0;
}
.heading-price {
  min-width: 210px;
  text-align: right;
}
.heading-price > span {
  color: var(--muted);
  font-size: 12px;
}
.heading-price p {
  font-size: 12px;
  color: var(--muted);
  margin: 0 0 10px;
}
.heading-price strong {
  font-size: 26px;
  color: var(--primary);
}
.heading-price .trip-link {
  padding: 10px 16px;
  font-size: 13px;
}
.overview-grid {
  display: grid;
  grid-template-columns: 1fr 1.15fr 1fr;
  gap: 16px;
}
.overview-card {
  border: 1px solid var(--border);
  border-radius: 8px;
  padding: 18px;
  min-width: 0;
}
.reviews-preview {
  background: var(--soft);
}
.overview-title {
  display: flex;
  justify-content: space-between;
  align-items: start;
  gap: 8px;
  margin-bottom: 14px;
}
.overview-title h2 {
  font-size: 15px;
  line-height: 1.35;
  margin: 0;
}
.overview-title a {
  font-size: 11px;
  white-space: nowrap;
}
.overview-card p {
  font-size: 12px;
}
.review-score {
  color: var(--primary);
  margin-bottom: 14px;
}
.review-score strong {
  font-size: 26px;
}
.review-score span {
  display: block;
  color: var(--muted);
}
blockquote {
  font-size: 12px;
  line-height: 1.7;
  margin: 0;
  color: var(--text);
}
.trip-description {
  color: var(--muted);
  line-height: 1.7;
}
.overview-facts {
  display: grid;
  gap: 8px;
  color: var(--primary);
  font-size: 12px;
}
.overview-facts span {
  display: flex;
  align-items: center;
  gap: 8px;
}
.option-highlights {
  display: grid;
  gap: 8px;
  padding: 0;
  margin: 0;
  list-style: none;
  font-size: 12px;
}
.option-highlights li {
  display: flex;
  align-items: center;
  gap: 8px;
}
.child-offer {
  margin: 14px 0 0;
  border-top: 1px solid var(--border);
  padding-top: 12px;
  color: var(--primary);
}
.detail-layout {
  display: grid;
  grid-template-columns: minmax(0, 1fr) 340px;
  gap: 24px;
  align-items: start;
  margin-top: 24px;
}
.detail-main {
  display: grid;
  gap: 24px;
  min-width: 0;
}
.trip-panel h2 {
  font-size: 22px;
}
.extras {
  list-style: none;
  padding: 0;
  margin: 0;
}
.extras li {
  display: grid;
  grid-template-columns: 38px minmax(0, 1fr) auto;
  align-items: center;
  gap: 12px;
  padding: 18px 0;
  border-top: 1px solid var(--border);
  font-size: 14px;
}
.extras small {
  display: block;
  color: var(--muted);
  margin-top: 4px;
  font-size: 12px;
}
.extra-icon {
  display: grid;
  place-items: center;
  width: 36px;
  height: 36px;
  background: var(--soft);
  color: var(--primary);
  border-radius: 6px;
}
.policy-grid {
  display: grid;
  grid-template-columns: 1fr 1fr;
  gap: 24px;
  margin-top: 24px;
}
.policy-grid h3 {
  font-size: 15px;
  margin: 12px 0 8px;
}
.policy-grid p {
  font-size: 13px;
  margin: 0;
  color: var(--muted);
}
.policy-grid svg {
  color: var(--primary);
}
.booking-card {
  padding: 24px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
  position: sticky;
  top: 20px;
  scroll-margin-top: 20px;
}
.booking-card-heading {
  display: flex;
  gap: 10px;
  align-items: center;
  color: var(--primary);
}
.booking-card h2 {
  font-size: 19px;
  margin: 0;
}
.booking-card > p {
  font-size: 12px;
  margin: 12px 0 18px;
}
.departures {
  display: grid;
  gap: 10px;
  list-style: none;
  padding: 0;
  margin: 0;
}
.departures li {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px;
  padding: 12px;
  border: 1px solid var(--border);
  border-radius: 6px;
  font-size: 12px;
}
.seats {
  font-weight: 700;
  color: var(--ok);
}
.seats.low {
  color: var(--warn);
}
.seats.full {
  color: var(--danger);
}
.booking-price {
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid var(--border);
  margin-top: 20px;
  padding-top: 16px;
}
.booking-price span {
  color: var(--muted);
  font-size: 12px;
}
.booking-price strong {
  color: var(--primary);
  font-size: 28px;
}
.book {
  width: 100%;
  margin: 14px 0 10px;
}
.missing {
  text-align: center;
  padding: 80px 0;
}
#extras,
#reviews {
  scroll-margin-top: 20px;
}
@media (max-width: 900px) {
  .overview-grid {
    grid-template-columns: 1fr 1fr;
  }
  .overview-card:last-child {
    grid-column: 1/-1;
  }
  .detail-layout {
    grid-template-columns: minmax(0, 1fr);
  }
  .booking-card {
    position: static;
    grid-row: 1;
  }
}
@media (max-width: 600px) {
  .trip-overview {
    padding: 18px;
  }
  .trip-heading {
    display: block;
  }
  .trip-heading h1 {
    font-size: 27px;
  }
  .heading-price {
    margin-top: 20px;
    text-align: left;
  }
  .overview-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .overview-card:last-child {
    grid-column: auto;
  }
  .policy-grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .extras li {
    grid-template-columns: 30px minmax(0, 1fr);
  }
  .extras strong {
    grid-column: 2;
    font-size: 13px;
  }
}
</style>
