<script setup>
import { computed } from 'vue'
const props = defineProps({ status: { type: String, default: 'pending' } })
const normalized = computed(() => props.status.trim().toLowerCase())
const tone = computed(
  () =>
    ({
      confirmed: 'ok',
      active: 'ok',
      pending: 'warn',
      cancelled: 'danger',
      canceled: 'danger',
      blocked: 'danger',
      completed: 'neutral',
      inactive: 'neutral',
    })[normalized.value] || 'neutral',
)
</script>
<template>
  <span class="ui-badge" :class="tone"
    ><slot>{{ normalized.charAt(0).toUpperCase() + normalized.slice(1) }}</slot></span
  >
</template>
<style scoped>
.ui-badge {
  display: inline-block;
  border: 1px solid currentColor;
  border-radius: 999px;
  padding: 2px 10px;
  font-size: 12px;
  font-weight: 700;
  line-height: 1.5;
}
.ok {
  color: var(--ok);
}
.warn {
  color: var(--warn);
}
.danger {
  color: var(--danger);
}
.neutral {
  color: var(--muted);
}
</style>
