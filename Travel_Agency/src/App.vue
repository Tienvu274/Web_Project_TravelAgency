<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
import BaseButton from './components/BaseButton.vue'

const auth = useAuthStore()
const router = useRouter()
const error = ref('')

async function logout() {
  error.value = ''
  try {
    auth.logout()
    await router.replace({ name: 'login' })
  } catch (reason) {
    error.value = reason.message
  }
}
</script>

<template>
  <div class="app-shell">
    <header class="page-container">
      <RouterLink class="brand" to="/">Travel Agency</RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink to="/packages">Packages</RouterLink>
        <template v-if="auth.isAuthenticated">
          <RouterLink to="/my-bookings">My bookings</RouterLink>
          <RouterLink to="/profile">Profile</RouterLink>
          <RouterLink v-if="auth.isAdmin" to="/admin">Admin</RouterLink>
          <span>Hi, {{ auth.currentUser.firstName }}</span>
          <BaseButton size="small" @click="logout">Logout</BaseButton>
        </template>
        <template v-else>
          <RouterLink to="/login">Login</RouterLink>
          <RouterLink to="/register">Register</RouterLink>
        </template>
      </nav>
    </header>
    <p v-if="error" role="alert" class="page-container">{{ error }}</p>
    <RouterView />
  </div>
</template>

<style scoped>
header,
nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 1rem;
}
header {
  justify-content: space-between;
}
.brand {
  font-size: 1.4rem;
  font-weight: 700;
}
</style>
