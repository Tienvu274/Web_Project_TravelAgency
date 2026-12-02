<script setup>
import { useThemeStore } from './stores/theme.js'
import { useRouter } from 'vue-router'
import { useAuthStore } from './stores/auth.js'
import { useNotificationStore } from './stores/notifications.js'
import AppIcon from './components/AppIcon.vue'
import AppNotification from './components/AppNotification.vue'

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
    <header class="page-container site-header">
      <RouterLink class="brand" to="/" aria-label="Travel Agency, home">
        <span class="brand-mark"><AppIcon name="compass" :size="20" /></span>
        <span class="brand-name">travel agency<span class="brand-dot">.</span></span>
      </RouterLink>
      <nav aria-label="Main navigation" class="main-nav">
        <RouterLink to="/packages" class="nav-link">Discover</RouterLink>
        <RouterLink to="/wishlist" class="nav-link"><AppIcon name="heart" /> Saved</RouterLink>
        <template v-if="auth.isAuthenticated">
          <RouterLink v-if="auth.isAdmin" to="/admin" class="nav-link"
            ><AppIcon name="shield" /> Admin</RouterLink
          >
          <RouterLink to="/profile" class="nav-link"
            ><AppIcon name="user" /> {{ auth.currentUser.firstName }}</RouterLink
          >
        </template>
      </nav>
      <div class="header-actions">
        <button
          type="button"
          class="icon-button"
          :aria-pressed="theme.dark"
          :aria-label="theme.dark ? 'Switch to light mode' : 'Switch to dark mode'"
          :title="theme.dark ? 'Light mode' : 'Dark mode'"
          @click="theme.dark = !theme.dark"
        >
          <AppIcon :name="theme.dark ? 'sun' : 'moon'" />
        </button>
        <template v-if="auth.isAuthenticated">
          <RouterLink to="/my-bookings" class="outline-link"
            ><AppIcon name="ticket" /> My trips</RouterLink
          >
          <button
            type="button"
            class="icon-button"
            aria-label="Log out"
            title="Log out"
            @click="logout"
          >
            <AppIcon name="logout" />
          </button>
        </template>
        <template v-else>
          <RouterLink to="/login" class="nav-link">Log in</RouterLink>
          <RouterLink to="/register" class="solid-link">Sign up</RouterLink>
        </template>
      </div>
    </header>
    <AppNotification />
    <div id="main-content" tabindex="-1"><RouterView /></div>
    <footer class="site-footer">
      <div class="page-container footer-inner">
        <div>
          <p class="footer-brand">travel agency<span class="brand-dot">.</span></p>
          <p class="ui-muted">Small-group trips, booked in a few clicks.</p>
        </div>
        <nav aria-label="Footer" class="footer-links">
          <RouterLink to="/packages">All trips</RouterLink>
          <RouterLink to="/wishlist">Saved trips</RouterLink>
          <RouterLink to="/my-bookings">My trips</RouterLink>
        </nav>
        <p class="ui-muted footer-note">
          EFREI Web Programming project · Demo data, no real payment.
        </p>
      </div>
    </footer>
  </div>
</template>

<style scoped>
.site-header {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 12px 28px;
  padding-top: 18px;
  padding-bottom: 18px;
}
.brand {
  display: inline-flex;
  align-items: center;
  gap: 10px;
  color: var(--text);
  margin-right: auto;
}
.brand:hover {
  text-decoration: none;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 34px;
  height: 34px;
  border-radius: 50%;
  background: var(--primary);
  color: var(--on-primary);
}
.brand-name,
.footer-brand {
  font-family: var(--serif);
  font-size: 24px;
  font-weight: 700;
  letter-spacing: -0.03em;
  color: var(--text);
}
.brand-dot {
  color: var(--accent-ink);
}
.main-nav,
.header-actions {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 6px 22px;
}
.header-actions {
  gap: 10px;
}
.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 6px 0;
  border-bottom: 2px solid transparent;
  color: var(--muted);
  font-weight: 600;
}
.nav-link:hover {
  color: var(--text);
  text-decoration: none;
}
.nav-link.router-link-active {
  color: var(--text);
  border-bottom-color: var(--accent-ink);
}
.outline-link,
.solid-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 9px 16px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  font-weight: 600;
  color: var(--primary);
}
.outline-link:hover {
  text-decoration: none;
  background: var(--soft);
}
.outline-link.router-link-active {
  border-color: var(--primary);
}
.solid-link {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}
.solid-link:hover {
  text-decoration: none;
  background: var(--primary-hover);
}
.icon-button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--border-strong);
  border-radius: 50%;
  background: transparent;
  color: var(--primary);
}
.icon-button:hover {
  background: var(--soft);
}
.site-footer {
  margin-top: auto;
  border-top: 1px solid var(--border);
  background: var(--surface);
}
.footer-inner {
  display: grid;
  grid-template-columns: 1.4fr 1fr;
  gap: 8px 24px;
  align-items: start;
}
.footer-inner p {
  margin: 0;
}
.footer-brand {
  font-size: 20px;
}
.footer-links {
  display: flex;
  flex-wrap: wrap;
  justify-content: flex-end;
  gap: 18px;
  font-weight: 600;
}
.footer-note {
  grid-column: 1 / -1;
  font-size: 13px;
  padding-top: 14px;
  margin-top: 8px;
  border-top: 1px solid var(--border);
}
@media (max-width: 760px) {
  .site-header {
    gap: 10px 16px;
  }
  .main-nav {
    order: 3;
    width: 100%;
    gap: 4px 18px;
  }
  .footer-inner {
    grid-template-columns: 1fr;
  }
  .footer-links {
    justify-content: flex-start;
  }
}
</style>
