import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import './style.css'

createApp(App).use(createPinia()).mount('#app')
// The loader lives in the HTML, so it can show before this script starts.
requestAnimationFrame(() => document.getElementById('boot')?.remove())

// Stores the whole game for offline play, once the page itself has finished loading.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    setTimeout(() => navigator.serviceWorker.register('/sw.js').catch(() => {}), 1500)
  })
}
