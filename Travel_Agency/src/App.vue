<script setup>
import { useThemeStore } from './stores/theme.js'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
import { useNotificationStore } from './stores/notifications.js'
import AppNotification from './components/AppNotification.vue'
import BaseButton from './components/BaseButton.vue'

const theme = useThemeStore()
const auth = useAuthStore()
const notifications = useNotificationStore()
const router = useRouter()

async function logout() {
  try {
    auth.logout()
    await router.replace({ name: 'login' })
    notifications.success('Logout successful')
  } catch (reason) {
    notifications.error(reason.message)
  }
}
</script>

<template>
  <div class="app-shell">
    <a class="skip-link" href="#main-content">Skip to content</a>
    <header class="page-container">
      <RouterLink class="brand" to="/">Travel Agency</RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink to="/packages">Packages</RouterLink>
        <RouterLink to="/wishlist">Wishlist</RouterLink>
        <BaseButton size="small" :aria-pressed="theme.dark" @click="theme.dark = !theme.dark">{{
          theme.dark ? 'Light mode' : 'Dark mode'
        }}</BaseButton>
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
    <AppNotification />
    <div id="main-content" tabindex="-1"><RouterView /></div>
    <footer class="page-container app-footer">
      Travel Agency · <RouterLink to="/packages">Explore trips</RouterLink>
    </footer>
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
