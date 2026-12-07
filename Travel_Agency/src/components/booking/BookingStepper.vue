<template>
  <ol class="stepper">
    <li
      v-for="(label, i) in steps"
      :key="label"
      :class="{ done: i < current, active: i === current }"
    >
      <span class="num">{{ i < current ? '✓' : i + 1 }}</span>
      <span class="label">{{ label }}</span>
    </li>
  </ol>
</template>

<script>
export default {
  name: 'BookingStepper',
  props: {
    steps: { type: Array, required: true },
    current: { type: Number, default: 0 },
  },
}
</script>

<style scoped>
.stepper {
  display: flex;
  gap: 8px;
  list-style: none;
  padding: 0;
  margin: 0 0 24px;
}
.stepper li {
  flex: 1;
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 10px 12px;
  border-radius: 10px;
  background: var(--bg);
  border: 1px solid var(--border);
  color: var(--muted);
  font-size: 14px;
}
.stepper li.active {
  background: var(--primary);
  border-color: var(--primary);
  color: var(--on-primary);
  font-weight: 600;
}
.stepper li.done {
  background: var(--soft);
  /* --primary on --soft keeps the WCAG AA contrast that --ok did not reach (4.36:1) */
  color: var(--primary);
}
.stepper li.done .num {
  color: var(--ok);
  font-weight: 700;
}
.num {
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: grid;
  place-items: center;
  background: var(--surface);
  font-size: 13px;
  flex-shrink: 0;
}
.stepper li.active .num {
  background: var(--on-primary);
  color: var(--primary);
  font-weight: 700;
}
@media (max-width: 600px) {
  .label {
    display: none;
  }
  .stepper li {
    justify-content: center;
  }
}
</style>
