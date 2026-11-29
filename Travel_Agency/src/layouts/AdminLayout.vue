<script setup>
import { useRoute } from 'vue-router'

const route = useRoute()
// Sections are matched by path prefix so that sub-pages (e.g. /admin/packages/:id/edit)
// keep their section highlighted.
const links = [
  { to: { name: 'admin' }, label: 'Dashboard', prefix: null },
  { to: { name: 'admin-packages' }, label: 'Packages', prefix: '/admin/packages' },
  { to: { name: 'admin-bookings' }, label: 'Bookings', prefix: '/admin/bookings' },
  { to: { name: 'admin-users' }, label: 'Users', prefix: '/admin/users' },
]
const isActive = (link) =>
  link.prefix
    ? route.path === link.prefix || route.path.startsWith(`${link.prefix}/`)
    : route.name === 'admin'
</script>

<template>
  <div class="admin-layout page-container">
    <aside class="sidebar">
      <p class="sidebar-title">Admin portal</p>
      <nav aria-label="Admin navigation">
        <RouterLink
          v-for="link in links"
          :key="link.label"
          :to="link.to"
          :class="{ 'is-active': isActive(link) }"
          :aria-current="isActive(link) ? 'page' : undefined"
        >
          {{ link.label }}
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
  grid-template-columns: 220px minmax(0, 1fr);
  gap: 24px;
  align-items: start;
}
.sidebar {
  position: sticky;
  top: 16px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  padding: 16px 12px;
}
.sidebar-title {
  margin: 0 8px 10px;
  font-size: 12px;
  font-weight: 700;
  text-transform: uppercase;
  letter-spacing: 0.06em;
  color: var(--muted);
}
nav {
  display: grid;
  gap: 4px;
}
nav a {
  padding: 8px 10px;
  border-radius: 8px;
  color: var(--text);
  font-weight: 600;
}
nav a:hover {
  text-decoration: none;
  background: var(--bg);
}
nav a.is-active {
  background: var(--primary);
  color: var(--on-primary);
}
.admin-content {
  min-width: 0;
}
@media (max-width: 760px) {
  .admin-layout {
    grid-template-columns: minmax(0, 1fr);
    gap: 16px;
  }
  .sidebar {
    position: static;
    padding: 8px;
  }
  .sidebar-title {
    display: none;
  }
  nav {
    display: flex;
    overflow-x: auto;
  }
  nav a {
    white-space: nowrap;
  }
}
</style>
