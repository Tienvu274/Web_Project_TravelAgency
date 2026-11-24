<script setup>
import { useRoute } from 'vue-router'
const route = useRoute()
</script>

<template>
  <main>
    <h1>{{ route.meta.title }}</h1>
    <p v-if="route.name === 'not-found'">The page you requested could not be found.</p>
    <p v-else>This page is coming soon.</p>
    <RouterLink v-if="route.name !== 'home'" to="/">Back to home</RouterLink>
  </main>
</template>
