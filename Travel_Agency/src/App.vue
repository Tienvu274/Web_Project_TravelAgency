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
        <span class="brand-name">TRAVEL<span class="brand-dot">AGENCY</span></span>
      </RouterLink>
      <nav aria-label="Main navigation" class="main-nav">
        <RouterLink to="/" class="nav-link" exact-active-class="is-home">Home</RouterLink>
        <RouterLink to="/packages" class="nav-link">Destinations</RouterLink>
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
            ><AppIcon name="ticket" /> <span class="action-label">My trips</span></RouterLink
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
          <p class="footer-brand">TRAVEL<span class="brand-dot">AGENCY</span></p>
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
  gap: 16px 30px;
  padding-top: 22px;
  padding-bottom: 22px;
}
.brand {
  display: flex;
  align-items: center;
  gap: 10px;
  margin-right: auto;
  color: var(--text);
  text-decoration: none;
}
.brand-mark {
  display: grid;
  place-items: center;
  width: 38px;
  height: 38px;
  background: var(--accent);
  color: #142b3b;
  border-radius: 4px;
}
.brand-name,
.footer-brand {
  font-size: 20px;
  font-weight: 850;
  letter-spacing: -0.06em;
  color: var(--text);
}
.brand-dot {
  color: var(--primary);
  margin-left: 3px;
}
.main-nav,
.header-actions {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 18px;
}
.header-actions {
  gap: 10px;
}
.nav-link {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 8px 0;
  color: var(--muted);
  font-size: 14px;
  font-weight: 650;
  border-bottom: 2px solid transparent;
}
.nav-link:hover,
.nav-link.router-link-exact-active,
.nav-link.is-home {
  color: var(--text);
  border-color: var(--accent);
  text-decoration: none;
}
.outline-link,
.solid-link {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 10px 18px;
  border: 1px solid var(--border-strong);
  border-radius: 4px;
  color: var(--text);
  font-weight: 700;
  font-size: 14px;
}
.solid-link {
  background: var(--accent);
  color: #142b3b;
  border-color: var(--accent);
}
.outline-link:hover,
.solid-link:hover {
  text-decoration: none;
  filter: brightness(0.95);
}
.icon-button {
  display: grid;
  place-items: center;
  width: 40px;
  height: 40px;
  border: 1px solid var(--border);
  border-radius: 4px;
  background: var(--surface);
  color: var(--primary);
}
.site-footer {
  margin-top: auto;
  background: #142b3b;
  color: #d5e0e9;
}
.footer-inner {
  display: grid;
  grid-template-columns: 1fr auto;
  gap: 24px;
  padding-top: 40px;
  padding-bottom: 28px;
}
.footer-inner p {
  margin: 0;
}
.footer-brand {
  color: #fff;
  margin-bottom: 8px !important;
}
.footer-brand .brand-dot {
  color: #f3bf4f;
}
.footer-inner .ui-muted {
  color: #bacbd7;
}
.footer-links {
  display: flex;
  gap: 24px;
  flex-wrap: wrap;
}
.footer-links a {
  color: #fff;
}
.footer-note {
  grid-column: 1/-1;
  border-top: 1px solid #3b5263;
  padding-top: 20px;
  font-size: 12px;
}
@media (max-width: 900px) {
  .main-nav {
    order: 3;
    width: 100%;
    justify-content: center;
    border-top: 1px solid var(--border);
    padding-top: 10px;
  }
  .site-header {
    gap: 12px;
  }
}
@media (max-width: 520px) {
  .brand-name {
    font-size: 16px;
  }
  .brand-mark {
    width: 30px;
    height: 30px;
  }
  .header-actions {
    gap: 6px;
  }
  .solid-link,
  .outline-link {
    padding: 8px;
    font-size: 12px;
  }
  .header-actions .nav-link {
    font-size: 12px;
  }
  .footer-inner {
    grid-template-columns: 1fr;
  }
  /* phones: two header rows (brand + actions, then the menu) instead of three or four */
  .site-header {
    padding-top: 14px;
    padding-bottom: 10px;
  }
  .main-nav {
    gap: 16px;
    flex-wrap: nowrap;
    justify-content: flex-start;
    overflow-x: auto;
    scrollbar-width: none;
    white-space: nowrap;
  }
  .main-nav::-webkit-scrollbar {
    display: none;
  }
  .icon-button {
    width: 36px;
    height: 36px;
  }
  .outline-link {
    padding: 8px 10px;
  }
  /* "My trips" becomes an icon button; its words stay for screen readers */
  .action-label {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
}
@media (max-width: 400px) {
  /* the brand link keeps its accessible name "Travel Agency, home" */
  .brand-name {
    position: absolute;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
}
</style>
