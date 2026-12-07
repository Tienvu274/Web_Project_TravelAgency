<script setup>
import { ref, watch } from 'vue'
import BaseModal from './BaseModal.vue'
import BaseButton from './BaseButton.vue'
defineProps({
  images: { type: Array, required: true },
  destination: { type: String, required: true },
})
const open = ref(false)
const current = ref(0)
watch(open, (value) => {
  if (!value) current.value = 0
})
function show(index) {
  current.value = index
  open.value = true
}
</script>
<template>
  <section class="photo-grid" :class="{ single: images.length < 2 }" aria-label="Trip photos">
    <button
      v-for="(image, index) in images.slice(0, 3)"
      :key="image"
      type="button"
      :aria-label="`Open photo ${index + 1} of ${destination}`"
      @click="show(index)"
    >
      <img
        :src="image"
        :alt="`${destination}, trip photo ${index + 1}`"
        :loading="index ? 'lazy' : 'eager'"
      /><span v-if="index === Math.min(images.length, 3) - 1" class="photo-count"
        >View {{ images.length === 1 ? 'photo' : `all ${images.length} photos` }}</span
      >
    </button>
    <p v-if="!images.length" class="no-photo">Photos will be available soon.</p>
  </section>
  <BaseModal v-model="open" wide :title="`${destination} photos`" title-id="trip-photos-title">
    <img
      v-if="images[current]"
      class="gallery-photo"
      :src="images[current]"
      :alt="`${destination}, trip photo ${current + 1}`"
    />
    <template #footer
      ><template v-if="images.length > 1"
        ><BaseButton :disabled="current === 0" @click="current--">Previous photo</BaseButton
        ><span class="gallery-count" aria-live="polite"
          >{{ current + 1 }} / {{ images.length }}</span
        ><BaseButton :disabled="current === images.length - 1" @click="current++"
          >Next photo</BaseButton
        ></template
      ></template
    >
  </BaseModal>
</template>
<style scoped>
.photo-grid {
  display: grid;
  grid-template-columns: 1.55fr 1fr;
  grid-template-rows: 160px 160px;
  gap: 8px;
  border-radius: 12px;
  overflow: hidden;
  background: var(--soft);
}
.photo-grid button {
  position: relative;
  display: block;
  padding: 0;
  border: 0;
  background: var(--soft);
  overflow: hidden;
}
.photo-grid button:first-child {
  grid-row: 1/3;
}
.photo-grid button:nth-child(2):last-of-type {
  grid-row: 1/3;
}
.photo-grid.single {
  grid-template-columns: 1fr;
}
.photo-grid img {
  width: 100%;
  height: 100%;
  object-fit: cover;
  transition: transform 0.25s;
}
.photo-grid button:hover img {
  transform: scale(1.025);
}
.photo-count {
  position: absolute;
  right: 14px;
  bottom: 14px;
  padding: 8px 13px;
  border-radius: 5px;
  background: #142b3be8;
  color: #fff;
  font-size: 12px;
  font-weight: 700;
}
.gallery-photo {
  width: 100%;
  max-height: 65vh;
  object-fit: contain;
  background: var(--bg);
}
.gallery-count {
  align-self: center;
  font-size: 13px;
}
.no-photo {
  padding: 32px;
  color: var(--muted);
}
@media (max-width: 600px) {
  .photo-grid {
    grid-template-columns: 1.3fr 1fr;
    grid-template-rows: 105px 105px;
  }
  .photo-count {
    font-size: 10px;
    padding: 6px 8px;
    right: 8px;
    bottom: 8px;
  }
}
</style>
