<script setup>
import { ref, computed } from 'vue'
import { useRouter } from 'vue-router'
import { usePackageStore } from '../stores/packages.js'
import PackageCard from '../components/PackageCard.vue'
import BaseButton from '../components/BaseButton.vue'
const router = useRouter(),
  packages = usePackageStore(),
  q = ref('')
const featured = computed(() => packages.activePackages.filter((p) => p.featured))
</script>
<template>
  <main class="page-container">
    <section class="travel-hero">
      <p>TRAVEL AGENCY · EXPLORE THE WORLD</p>
      <h1>Find your next adventure</h1>
      <p>Discover curated trips, from city escapes to mountain adventures.</p>
      <form
        class="ui-actions"
        @submit.prevent="router.push({ name: 'packages', query: q.trim() ? { q: q.trim() } : {} })"
      >
        <label for="home-search">Destination</label
        ><input id="home-search" v-model="q" placeholder="Where would you like to go?" /><BaseButton
          type="submit"
          variant="primary"
          >Search trips</BaseButton
        >
      </form>
    </section>
    <section>
      <div class="ui-actions section-heading">
        <h2>Featured offers</h2>
        <RouterLink to="/packages">Explore all packages →</RouterLink>
      </div>
      <div class="ui-grid"><PackageCard v-for="pkg in featured" :key="pkg.id" :pkg="pkg" /></div>
      <p v-if="!featured.length">No featured trips currently.</p>
    </section>
  </main>
</template>
