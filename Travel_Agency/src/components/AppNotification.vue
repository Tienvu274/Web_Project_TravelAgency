<script setup>
import { useNotificationStore } from '../stores/notifications.js'
const notifications = useNotificationStore()
</script>

<template>
  <section
    v-if="notifications.notification"
    class="notification"
    :class="notifications.notification.type"
    :role="notifications.notification.type === 'error' ? 'alert' : 'status'"
    aria-atomic="true"
  >
    <div>
      <strong>{{ notifications.notification.type === 'error' ? 'Error' : 'Success' }}</strong>
      <p>{{ notifications.notification.message }}</p>
    </div>
    <button type="button" aria-label="Dismiss notification" @click="notifications.dismiss">
      ×
    </button>
  </section>
</template>

<style scoped>
.notification {
  position: fixed;
  top: 24px;
  right: 24px;
  z-index: 1000;
  width: min(360px, calc(100vw - 32px));
  display: flex;
  align-items: flex-start;
  gap: 16px;
  padding: 16px;
  border: 1px solid var(--border);
  border-left: 5px solid var(--ok);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  background: var(--surface);
  color: var(--text);
}
.notification.error {
  border-left-color: var(--danger);
}
.notification div {
  flex: 1;
  min-width: 0;
}
.notification strong {
  color: var(--ok);
}
.notification.error strong {
  color: var(--danger);
}
p {
  margin: 4px 0 0;
  overflow-wrap: anywhere;
}
button {
  border: 0;
  background: transparent;
  color: var(--muted);
  padding: 0 4px;
  font-size: 22px;
  line-height: 1;
}
@media (max-width: 600px) {
  .notification {
    top: 16px;
    right: 16px;
  }
}
</style>
