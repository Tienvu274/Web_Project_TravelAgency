<script setup>
import { useRoute } from 'vue-router'
import AppIcon from '../components/AppIcon.vue'

const route = useRoute()
const links = [
  { to: { name: 'admin' }, label: 'Dashboard', icon: 'sliders', prefix: null },
  {
    to: { name: 'admin-packages' },
    label: 'Packages',
    icon: 'mountain',
    prefix: '/admin/packages',
  },
  { to: { name: 'admin-bookings' }, label: 'Bookings', icon: 'ticket', prefix: '/admin/bookings' },
  { to: { name: 'admin-users' }, label: 'Users', icon: 'users', prefix: '/admin/users' },
]
const isActive = (link) =>
  link.prefix
    ? route.path === link.prefix || route.path.startsWith(`${link.prefix}/`)
    : route.name === 'admin'
</script>

<template>
  <div class="admin-layout page-container">
    <aside class="sidebar">
      <p class="sidebar-title">Agency workspace</p>
      <nav aria-label="Admin navigation">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          :class="{ 'is-active': isActive(link) }"
          :aria-current="isActive(link) ? 'page' : undefined"
        >
          <AppIcon :name="link.icon" :size="18" /> {{ link.label }}
        </RouterLink>
      </nav>
    </aside>
    <main class="admin-content">
      <RouterView />
    </main>
  </div>
</template>

<style scoped>
.admin-layout {
  display: grid;
  grid-template-columns: 210px minmax(0, 1fr);
  gap: 32px;
  align-items: start;
}
.sidebar {
  min-width: 0;
  position: sticky;
  top: 20px;
  background: #142b3b;
  border-radius: 6px;
  padding: 26px 12px;
  color: #fff;
}
.sidebar-title {
  margin: 0 12px 24px;
  color: #f3bf4f;
  font-size: 11px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.12em;
}
nav {
  display: grid;
  gap: 8px;
}
nav a {
  display: flex;
  align-items: center;
  gap: 12px;
  padding: 13px 12px;
  border-left: 3px solid transparent;
  color: #d2dfeb;
  font-size: 14px;
  font-weight: 600;
}
nav a:hover {
  background: #213f54;
  text-decoration: none;
}
nav a.is-active {
  color: #fff;
  background: #25475e;
  border-color: #f3bf4f;
}
.admin-content {
  min-width: 0;
}
@media (max-width: 760px) {
  .admin-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 24px;
  }
  .sidebar {
    min-width: 0;
    position: static;
    padding: 10px;
  }
  .sidebar-title {
    display: none;
  }
  nav {
    display: flex;
    overflow-x: auto;
    gap: 4px;
  }
  nav a {
    white-space: nowrap;
    padding: 10px;
    border-left: 0;
    border-bottom: 3px solid transparent;
    gap: 6px;
  }
}
</style>
