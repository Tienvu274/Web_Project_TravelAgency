<script setup>
defineProps({
  variant: {
    type: String,
    default: 'secondary',
    validator: (v) => ['primary', 'secondary', 'danger'].includes(v),
  },
  size: { type: String, default: 'normal', validator: (v) => ['normal', 'small'].includes(v) },
  type: { type: String, default: 'button' },
  disabled: Boolean,
  full: Boolean,
})
</script>
<template>
  <button :type="type" :disabled="disabled" class="ui-button" :class="[variant, size, { full }]">
    <slot />
  </button>
</template>
<style scoped>
.ui-button {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  padding: 11px 20px;
  border: 1px solid var(--border-strong);
  border-radius: 8px;
  background: transparent;
  color: var(--primary);
  font-weight: 600;
  transition:
    background 0.15s ease,
    border-color 0.15s ease,
    color 0.15s ease;
}
.ui-button.primary {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
}
.ui-button.primary:hover:not(:disabled) {
  background: var(--primary-hover);
}
.ui-button.secondary:hover:not(:disabled) {
  border-color: var(--primary);
  background: var(--soft);
}
.ui-button.danger {
  color: var(--danger);
  border-color: var(--danger);
}
.ui-button.danger:hover:not(:disabled) {
  background: var(--danger);
  color: var(--bg);
}
.ui-button.small {
  padding: 6px 12px;
  font-size: 13px;
}
.ui-button.full {
  width: 100%;
}
</style>
