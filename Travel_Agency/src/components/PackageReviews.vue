<script setup>
import { computed, ref } from 'vue'
import { useReviewStore } from '../stores/reviews.js'
import { useBookingStore } from '../stores/bookings.js'
import { useAuthStore } from '../stores/auth.js'
import BaseButton from './BaseButton.vue'
const props = defineProps({ packageId: { type: String, required: true } })
const reviews = useReviewStore(),
  bookings = useBookingStore(),
  auth = useAuthStore()
const list = computed(() => reviews.forPackage(props.packageId))
const eligible = computed(() =>
  bookings.myBookings.filter(
    (b) =>
      b.packageId === props.packageId &&
      b.status === 'completed' &&
      !list.value.some((r) => r.bookingId === b.id),
  ),
)
const rating = ref(5),
  comment = ref(''),
  error = ref('')
function submit() {
  error.value = ''
  try {
    if (!eligible.value.length || !auth.currentUser)
      throw new Error('A completed booking is required')
    if (
      !comment.value.trim() ||
      !Number.isInteger(rating.value) ||
      rating.value < 1 ||
      rating.value > 5
    )
      throw new Error('Enter a comment and a rating from 1 to 5')
    reviews.create({
      packageId: props.packageId,
      userId: auth.currentUser.id,
      bookingId: eligible.value[0].id,
      rating: rating.value,
      comment: comment.value.trim(),
    })
    comment.value = ''
  } catch (e) {
    error.value = e.message
  }
}
</script>
<template>
  <section class="trip-panel">
    <h2>Customer reviews</h2>
    <p v-if="list.length">
      Average rating: {{ (list.reduce((sum, r) => sum + r.rating, 0) / list.length).toFixed(1) }} /
      5
    </p>
    <p v-else>No reviews yet.</p>
    <article v-for="r in list" :key="r.id" class="review">
      <strong>{{ r.rating }} / 5</strong>
      <p>{{ r.comment }}</p>
      <small>{{ r.createdAt.slice(0, 10) }}</small>
    </article>
    <form v-if="eligible.length" class="review-form" @submit.prevent="submit">
      <h3>Write a review</h3>
      <label
        >Rating<select v-model.number="rating">
          <option v-for="n in 5" :key="n" :value="n">{{ n }}</option>
        </select></label
      ><label>Comment<textarea v-model="comment" required maxlength="1000" /></label
      ><BaseButton type="submit" variant="primary">Submit review</BaseButton>
      <p v-if="error" role="alert">{{ error }}</p>
    </form>
    <p v-else class="ui-muted">Reviews require a completed, not yet reviewed booking.</p>
  </section>
</template>
