<script setup>
defineProps({ title: { type: String, default: '' } })
</script>
<template>
  <section class="ui-card">
    <header v-if="title || $slots.header" class="header">
      <slot name="header"
        ><h2>{{ title }}</h2></slot
      >
    </header>
    <slot />
    <footer v-if="$slots.footer" class="footer"><slot name="footer" /></footer>
  </section>
</template>
<style scoped>
.ui-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
  min-width: 0;
}
.header {
  margin-bottom: 12px;
}
.header h2 {
  margin: 0;
}
.footer {
  margin-top: 16px;
  padding-top: 14px;
  border-top: 1px solid var(--border);
}
</style>
