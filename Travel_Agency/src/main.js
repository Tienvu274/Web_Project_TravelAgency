import '@fontsource-variable/dm-sans'
import '@fontsource-variable/playfair-display'
import '@fontsource-variable/playfair-display/wght-italic.css'
import './assets/main.css'

import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { initializeData } from './services/seed.js'
import { createAppRouter } from './router/index.js'

try {
  await initializeData()

  const app = createApp(App)
  app.use(createPinia())
  const router = createAppRouter()
  app.use(router)
  await router.isReady()
  app.mount('#app')
} catch (error) {
  console.error('Unable to initialize application data:', error)

  const root = document.querySelector('#app')
  if (root) {
    root.textContent =
      'Unable to load application data. Check browser storage access and existing ta_* data, then reload.'
  }
}
