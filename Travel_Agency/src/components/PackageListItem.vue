<script setup>
import { computed } from 'vue'
import { useWishlistStore } from '../stores/wishlist.js'
import { useReviewStore } from '../stores/reviews.js'
import { packageImage } from '../utils/packageImages.js'
import AppIcon from './AppIcon.vue'

const props = defineProps({ pkg: { type: Object, required: true } })
const wishlist = useWishlistStore()
const reviews = useReviewStore()
const saved = computed(() => wishlist.ids.includes(props.pkg.id))
const image = computed(() => packageImage(props.pkg, 700))
const list = computed(() => reviews.forPackage(props.pkg.id))
const rating = computed(() =>
  list.value.length
    ? (
        list.value.reduce((sum, review) => sum + Number(review.rating), 0) / list.value.length
      ).toFixed(1)
    : '',
)
const category = computed(() =>
  String(props.pkg.category ?? '').replace(/^./, (value) => value.toUpperCase()),
)
const price = computed(() =>
  new Intl.NumberFormat('en-GB', {
    style: 'currency',
    currency: 'EUR',
    maximumFractionDigits: 0,
  }).format(Number(props.pkg.pricePerAdult) || 0),
)
</script>
<template>
  <article class="result-card">
    <RouterLink
      class="result-photo"
      :to="{ name: 'package-detail', params: { id: pkg.id } }"
      :aria-label="`View ${pkg.title}`"
      ><img
        v-if="image"
        :src="image"
        :alt="`${pkg.destination}, ${pkg.country}`"
        loading="lazy"
      /><span v-if="pkg.featured">Featured journey</span></RouterLink
    >
    <div class="result-information">
      <div class="result-heading">
        <h2>
          <RouterLink :to="{ name: 'package-detail', params: { id: pkg.id } }">{{
            pkg.title
          }}</RouterLink>
        </h2>
        <button
          class="save-trip"
          type="button"
          :aria-pressed="saved"
          :aria-label="saved ? `Remove ${pkg.title} from saved trips` : `Save ${pkg.title}`"
          @click="wishlist.toggle(pkg.id)"
        >
          <AppIcon name="heart" />
        </button>
      </div>
      <p class="location">
        <AppIcon name="pin" :size="15" />{{ pkg.destination }}, {{ pkg.country }}
      </p>
      <div class="trip-facts">
        <span>{{ category }}</span><span
          ><AppIcon name="clock" :size="14" />{{ pkg.durationDays }} days</span
        ><span v-if="pkg.childDiscount"
          >Children save {{ Math.round(pkg.childDiscount * 100) }}%</span
        >
      </div>
      <p class="description">{{ pkg.description }}</p>
      <blockquote v-if="list.length">
        <strong
          >{{ rating }} / 5
          <span>· {{ list.length }} {{ list.length === 1 ? 'review' : 'reviews' }}</span></strong
        >
        <p>{{ list[0].comment }}</p>
      </blockquote>
      <p v-else class="no-reviews">Be the first to review this journey.</p>
    </div>
    <div class="result-price">
      <span>From, per adult</span><strong>{{ price }}</strong
      ><small>For the full {{ pkg.durationDays }}-day trip</small
      ><RouterLink class="trip-link" :to="{ name: 'package-detail', params: { id: pkg.id } }"
        >View trip <AppIcon name="arrow" :size="16"
      /></RouterLink>
    </div>
  </article>
</template>
<style scoped>
.result-card {
  display: grid;
  grid-template-columns: 220px minmax(0, 1fr) 170px;
  min-width: 0;
  overflow: hidden;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: 10px;
}
.result-photo {
  position: relative;
  min-height: 240px;
  background: var(--soft);
}
.result-photo img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.result-photo > span {
  position: absolute;
  top: 14px;
  left: 12px;
  padding: 4px 9px;
  color: #142b3b;
  background: #f3bf4f;
  font-size: 11px;
  font-weight: 750;
  border-radius: 4px;
}
.result-information {
  min-width: 0;
  padding: 20px;
  display: flex;
  flex-direction: column;
}
.result-heading {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  align-items: start;
}
h2 {
  font-size: 20px;
  margin: 0 0 8px;
}
h2 a {
  color: var(--text);
}
.save-trip {
  display: grid;
  place-items: center;
  flex-shrink: 0;
  border: 0;
  width: 30px;
  height: 30px;
  border-radius: 50%;
  background: var(--soft);
  color: var(--primary);
}
.save-trip[aria-pressed='true'] {
  color: var(--danger);
}
.save-trip[aria-pressed='true'] :deep(path) {
  fill: currentColor;
}
.location {
  display: flex;
  align-items: center;
  gap: 5px;
  font-size: 13px;
  color: var(--muted);
  margin: 0 0 12px;
}
.trip-facts {
  display: flex;
  gap: 6px;
  flex-wrap: wrap;
  margin-bottom: 12px;
}
.trip-facts span {
  display: inline-flex;
  align-items: center;
  gap: 5px;
  padding: 3px 7px;
  background: var(--soft);
  color: var(--primary);
  font-size: 11px;
  font-weight: 650;
  border-radius: 3px;
}
.description {
  color: var(--muted);
  font-size: 13px;
  margin: 0 0 14px;
}
blockquote {
  padding: 10px 12px;
  margin: auto 0 0;
  border-left: 2px solid var(--primary);
  background: var(--bg);
  font-size: 12px;
}
blockquote strong {
  color: var(--primary);
}
blockquote strong span {
  color: var(--muted);
  font-weight: 400;
}
blockquote p {
  margin: 5px 0 0;
  color: var(--muted);
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
  overflow: hidden;
}
.no-reviews {
  font-size: 12px;
  color: var(--muted);
  margin: auto 0 0;
}
.result-price {
  display: flex;
  flex-direction: column;
  justify-content: end;
  align-items: end;
  gap: 4px;
  padding: 20px 16px;
  border-left: 1px solid var(--border);
  text-align: right;
}
.result-price > span,
.result-price small {
  font-size: 11px;
  color: var(--muted);
}
.result-price strong {
  font-size: 26px;
  color: var(--primary);
}
.result-price .trip-link {
  margin-top: 14px;
  padding: 10px 14px;
  width: 100%;
  font-size: 13px;
}
@media (max-width: 1050px) {
  .result-card {
    grid-template-columns: 180px minmax(0, 1fr);
  }
  .result-price {
    grid-column: 1/-1;
    flex-direction: row;
    align-items: center;
    gap: 12px;
    border-left: 0;
    border-top: 1px solid var(--border);
    padding: 12px 16px;
    text-align: left;
  }
  .result-price .trip-link {
    width: auto;
    margin: 0 0 0 auto;
  }
  .result-price small {
    display: none;
  }
}
@media (max-width: 600px) {
  .result-card {
    grid-template-columns: 120px minmax(0, 1fr);
  }
  .result-photo {
    min-height: 180px;
  }
  .result-photo > span {
    font-size: 9px;
    left: 6px;
    top: 8px;
    padding: 3px 5px;
  }
  .result-information {
    padding: 14px 12px;
  }
  h2 {
    font-size: 17px;
  }
  .result-heading {
    gap: 4px;
  }
  .description,
  blockquote,
  .no-reviews {
    display: none;
  }
  .trip-facts {
    margin: 0;
  }
  .result-price strong {
    font-size: 22px;
  }
  .result-price > span {
    max-width: 60px;
  }
}
</style>
