<script setup lang="ts">
/*
 * Line icons drawn on a 24px grid. They inherit the text color, so every store
 * paints them with its own theme, and they are hidden from assistive technology:
 * the control that holds an icon always carries the accessible name.
 */
const PATHS = {
  search: ['M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14z', 'm20 20-4-4'],
  bag: ['M5 8h14l-1 12H6L5 8z', 'M9 8V6a3 3 0 0 1 6 0v2'],
  user: ['M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8z', 'M4 20c1.5-3.5 4.5-5 8-5s6.5 1.5 8 5'],
  menu: ['M4 7h16', 'M4 12h16', 'M4 17h16'],
  close: ['m6 6 12 12', 'M18 6 6 18'],
  chevronRight: ['m9 6 6 6-6 6'],
  chevronLeft: ['m15 6-6 6 6 6'],
  chevronDown: ['m6 9 6 6 6-6'],
  arrowRight: ['M5 12h14', 'm13 6 6 6-6 6'],
  minus: ['M5 12h14'],
  plus: ['M12 5v14', 'M5 12h14'],
  check: ['m5 12.5 4.5 4.5L19 7.5'],
  truck: ['M3 6h11v10H3z', 'M14 10h4l3 3v3h-7', 'M7 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z', 'M17 19a1.5 1.5 0 1 0 0-3 1.5 1.5 0 0 0 0 3z'],
  package: ['M4 7.5 12 3l8 4.5v9L12 21l-8-4.5v-9z', 'M4 7.5 12 12l8-4.5', 'M12 12v9'],
  card: ['M3 6h18v12H3z', 'M3 10h18', 'M7 15h3'],
  home: ['M4 11 12 4l8 7', 'M6 9.5V20h12V9.5'],
  tag: ['M3 12V4h8l9 9-8 8-9-9z', 'M7.5 8.5h.01'],
  chart: ['M4 20V4', 'M4 20h16', 'M8 16v-5', 'M12 16V8', 'M16 16v-3'],
  box: ['M4 8h16v12H4z', 'M3 4h18v4H3z', 'M10 12h4'],
  users: ['M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z', 'M3 20c.8-3.2 3.2-5 6-5s5.2 1.8 6 5', 'M16 4.5a3.5 3.5 0 0 1 0 6.5', 'M18 15c1.6.6 2.6 2.2 3 5'],
  folder: ['M3 6h6l2 2h10v11H3z'],
  ticket: ['M3 8V6h18v2a3 3 0 0 0 0 6v2H3v-2a3 3 0 0 0 0-6z', 'M14 6v10'],
  palette: ['M12 3a9 9 0 0 0 0 18c1.5 0 2-1 2-2s-1-1.5-1-2.5S14 15 15 15h2a4 4 0 0 0 4-4c0-4.4-4-8-9-8z', 'M7.5 11.5h.01', 'M10 7.5h.01', 'M15 7.5h.01'],
  file: ['M6 3h8l4 4v14H6z', 'M14 3v4h4', 'M9 12h6', 'M9 16h6'],
  store: ['M4 9 5.5 4h13L20 9', 'M4 9a2.7 2.7 0 0 0 5.3 0 2.7 2.7 0 0 0 5.4 0A2.7 2.7 0 0 0 20 9', 'M5 11v9h14v-9', 'M10 20v-5h4v5'],
  settings: ['M4 7h10', 'M18 7h2', 'M16 5v4', 'M4 17h4', 'M12 17h8', 'M10 15v4'],
  shield: ['M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6l-7-3z', 'm9 12 2 2 4-4'],
  list: ['M9 6h11', 'M9 12h11', 'M9 18h11', 'M4.5 6h.01', 'M4.5 12h.01', 'M4.5 18h.01'],
  logout: ['M15 4h4v16h-4', 'M10 8l-4 4 4 4', 'M6 12h10'],
  external: ['M14 4h6v6', 'M20 4 11 13', 'M18 14v6H4V6h6'],
  activity: ['M3 12h4l3-8 4 16 3-8h4'],
} as const

export type IconName = keyof typeof PATHS

withDefaults(defineProps<{ name: IconName; size?: number }>(), { size: 20 })
</script>

<template>
  <svg
    :width="size"
    :height="size"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    stroke-width="1.75"
    stroke-linecap="round"
    stroke-linejoin="round"
    aria-hidden="true"
    focusable="false"
    class="shrink-0"
  >
    <path v-for="path in PATHS[name]" :key="path" :d="path" />
  </svg>
</template>
