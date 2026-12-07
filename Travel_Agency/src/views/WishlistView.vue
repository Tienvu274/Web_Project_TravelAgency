<script setup>
import { computed } from 'vue'
import { usePackageStore } from '../stores/packages.js'
import { useWishlistStore } from '../stores/wishlist.js'
import PackageCard from '../components/PackageCard.vue'
const store = usePackageStore(),
  wishlist = useWishlistStore()
const saved = computed(() => store.activePackages.filter((p) => wishlist.ids.includes(p.id)))
</script>
<template>
  <main class="page-container">
    <div class="page-intro"><h1 class="title">Saved trips</h1></div>
    <p class="ui-muted">Trips you have marked with the heart, ready when you are.</p>
    <div class="trip-grid"><PackageCard v-for="pkg in saved" :key="pkg.id" :pkg="pkg" /></div>
    <div v-if="!saved.length" class="empty">
      <p>No saved trips yet.</p>
      <RouterLink to="/packages" class="trip-link">Explore trips</RouterLink>
    </div>
  </main>
</template>
<style scoped>
.title {
  margin: 12px 0 6px;
  font-size: clamp(36px, 5vw, 56px);
  letter-spacing: -0.05em;
}
.trip-grid {
  margin-top: 24px;
}
.empty {
  margin-top: 24px;
  padding: 40px;
  text-align: center;
  border: 1px dashed var(--border-strong);
  border-radius: var(--radius);
}
</style>
