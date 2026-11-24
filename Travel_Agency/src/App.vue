<template>
  <div class="app-shell">
    <header>
      <RouterLink class="brand" to="/">Travel Agency</RouterLink>
      <nav aria-label="Main navigation">
        <RouterLink to="/packages">Packages</RouterLink>
        <RouterLink to="/my-bookings">My bookings</RouterLink>
        <RouterLink to="/profile">Profile</RouterLink>
        <RouterLink to="/login">Login</RouterLink>
      </nav>
    </header>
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
  margin-bottom: 2rem;
}
.brand {
  font-size: 1.4rem;
  font-weight: 700;
}
</style>
