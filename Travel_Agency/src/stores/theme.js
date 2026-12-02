import { ref, watch } from 'vue'
import { defineStore } from 'pinia'
export const useThemeStore = defineStore('theme', () => {
  const dark = ref(localStorage.getItem('ta_theme') === 'dark')
  watch(
    dark,
    (value) => {
      document.documentElement.dataset.theme = value ? 'dark' : 'light'
      localStorage.setItem('ta_theme', value ? 'dark' : 'light')
    },
    { immediate: true },
  )
  return { dark }
})
