<script setup>
import { HERO_PHOTO, unsplashUrl } from '../utils/packageImages.js'
defineProps({ title: { type: String, required: true }, subtitle: { type: String, required: true } })
const photo = unsplashUrl(HERO_PHOTO.id, 1000)
</script>
<template>
  <main class="page-container auth-layout">
    <aside
      class="auth-picture"
      :style="{ backgroundImage: `linear-gradient(0deg, #102d43e8, #102d4310), url(${photo})` }"
    >
      <div>
        <p>MAKE ROOM FOR A NEW PERSPECTIVE</p>
        <h2>Good journeys<br />begin with you.</h2>
        <span>{{ HERO_PHOTO.caption }}</span>
      </div>
    </aside>
    <section class="auth-content">
      <p class="eyebrow">Travel Agency</p>
      <h1>{{ title }}</h1>
      <p class="ui-muted">{{ subtitle }}</p>
      <slot />
    </section>
  </main>
</template>
<style scoped>
.auth-layout {
  display: grid;
  grid-template-columns: 1fr 1fr;
  min-height: 640px;
  padding-top: 20px;
  padding-bottom: 60px;
}
.auth-picture {
  background-position: center;
  background-size: cover;
  border-radius: 6px 0 0 6px;
  display: flex;
  align-items: end;
  padding: 46px;
  color: #fff;
}
.auth-picture p {
  color: #f3bf4f;
  font-size: 11px;
  font-weight: 700;
  letter-spacing: 0.15em;
}
.auth-picture h2 {
  font-size: 40px;
  line-height: 1.15;
}
.auth-picture span {
  font-size: 12px;
}
.auth-content {
  background: var(--surface);
  padding: 40px clamp(24px, 5vw, 72px);
  border: 1px solid var(--border);
  border-radius: 0 6px 6px 0;
}
.auth-content h1 {
  font-size: 32px;
}
.auth-content > .ui-muted {
  margin-bottom: 30px;
}
@media (max-width: 760px) {
  .auth-layout {
    grid-template-columns: 1fr;
    min-height: 0;
  }
  .auth-picture {
    min-height: 210px;
    padding: 24px;
    border-radius: 6px 6px 0 0;
  }
  .auth-picture h2 {
    font-size: 28px;
    margin-bottom: 12px;
  }
  .auth-content {
    padding: 30px 24px;
    border-radius: 0 0 6px 6px;
  }
}
</style>
