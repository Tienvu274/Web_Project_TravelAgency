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
    <h1>Your wishlist</h1>
    <div class="ui-grid"><PackageCard v-for="pkg in saved" :key="pkg.id" :pkg="pkg" /></div>
    <p v-if="!saved.length">
      No saved trips yet. <RouterLink to="/packages">Explore packages</RouterLink>
    </p>
  </main>
</template>
