import { createPinia } from 'pinia'
import { createApp } from 'vue'
import App from './App.vue'
import { startAppUpdates } from './lib/appUpdate'
import './style.css'

createApp(App).use(createPinia()).mount('#app')
// The loader lives in the HTML, so it can show before this script starts.
requestAnimationFrame(() => document.getElementById('boot')?.remove())

// Stores the whole game for offline play, and offers a refresh when a new version is ready.
if (import.meta.env.PROD) window.addEventListener('load', () => startAppUpdates())
