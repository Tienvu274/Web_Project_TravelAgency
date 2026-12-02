<script setup>
// Small outline icon set (24×24, stroke = currentColor), drawn in the style of Lucide icons.
import { computed } from 'vue'

const props = defineProps({
  name: { type: String, required: true },
  size: { type: [Number, String], default: 18 },
})

const c = (cx, cy, r) => ['circle', { cx, cy, r }]
const p = (d) => ['path', { d }]
const ICONS = {
  compass: [
    c(12, 12, 10),
    p('m16.2 7.8-1.8 5.4a2 2 0 0 1-1.3 1.3l-5.3 1.7 1.8-5.4a2 2 0 0 1 1.3-1.3z'),
  ],
  heart: [
    p(
      'M19 14c1.5-1.5 3-3.2 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.8 0-3 .5-4.5 2-1.5-1.5-2.7-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4 3 5.5l7 7z',
    ),
  ],
  pin: [p('M20 10c0 6-8 12-8 12s-8-6-8-12a8 8 0 0 1 16 0z'), c(12, 10, 3)],
  clock: [c(12, 12, 10), p('M12 6v6l4 2')],
  calendar: [
    p('M5 4h14a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2z'),
    p('M16 2v4M8 2v4M3 10h18'),
  ],
  arrow: [p('M7 17 17 7M7 7h10v10')],
  back: [p('M19 12H5M12 19l-7-7 7-7')],
  search: [c(11, 11, 8), p('m21 21-4.3-4.3')],
  moon: [p('M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9z')],
  sun: [
    c(12, 12, 4),
    p(
      'M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M6.3 17.7l-1.4 1.4M19.1 4.9l-1.4 1.4',
    ),
  ],
  ticket: [
    p(
      'M2 9a3 3 0 0 1 0 6v2a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-2a3 3 0 0 1 0-6V7a2 2 0 0 0-2-2H4a2 2 0 0 0-2 2z',
    ),
    p('M13 5v2M13 17v2M13 11v2'),
  ],
  user: [c(12, 7, 4), p('M19 21v-2a4 4 0 0 0-4-4H9a4 4 0 0 0-4 4v2')],
  shield: [p('M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z')],
  logout: [p('M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9')],
  mountain: [p('m8 3 4 8 5-5 5 15H2z')],
  sliders: [p('M4 21v-7M4 10V3M12 21v-9M12 8V3M20 21v-5M20 12V3M1 14h6M9 8h6M17 16h6')],
  users: [
    c(9, 7, 4),
    p('M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2M22 21v-2a4 4 0 0 0-3-3.9M16 3.1a4 4 0 0 1 0 7.8'),
  ],
  check: [p('M20 6 9 17l-5-5')],
}
const shapes = computed(() => ICONS[props.name] ?? [])
</script>

<template>
  <svg
    class="app-icon"
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.8"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
  >
    <component :is="tag" v-for="([tag, attrs], i) in shapes" :key="i" v-bind="attrs" />
  </svg>
</template>

<style scoped>
.app-icon {
  flex: none;
  display: inline-block;
  vertical-align: middle;
}
</style>
