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
  background: #f1f4f8;
  color: var(--muted);
  font-size: 14px;
}
.stepper li.active {
  background: #e0ecff;
  color: #1d4ed8;
  font-weight: 600;
}
.stepper li.done {
  background: #e7f7ee;
  color: var(--ok);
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
@media (max-width: 600px) {
  .label {
    display: none;
  }
  .stepper li {
    justify-content: center;
  }
}
</style>
