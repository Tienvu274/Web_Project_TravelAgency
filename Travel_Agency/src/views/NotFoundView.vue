<template>
  <main class="page-container">
    <h1>404 - Page not found</h1>
    <p>The page you requested does not exist.</p>
    <RouterLink class="home-link" to="/">Back to home</RouterLink>
  </main>
</template>

<style scoped>
/* a button, not a link told apart by its colour only (WCAG 1.4.1) */
.home-link {
  display: inline-flex;
  padding: 11px 20px;
  border-radius: var(--radius);
  background: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
}
.home-link:hover {
  background: var(--primary-hover);
  text-decoration: none;
}
</style>
