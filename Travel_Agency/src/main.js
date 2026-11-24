import './assets/main.css'

import { createApp } from 'vue'
import App from './App.vue'
import { initializeData } from './services/seed.js'

try {
  await initializeData()
  createApp(App).mount('#app')
} catch (error) {
  console.error('Unable to initialize application data:', error)
  const root = document.querySelector('#app')
  if (root) root.textContent = 'Unable to load application data. Check browser storage access and existing ta_* data, then reload.'
}
