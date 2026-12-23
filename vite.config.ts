import tailwindcss from '@tailwindcss/vite'
import vue from '@vitejs/plugin-vue'
import { defineConfig } from 'vite'
import { VitePWA } from 'vite-plugin-pwa'

export default defineConfig({
  plugins: [
    vue(),
    tailwindcss(),
    VitePWA({
      registerType: 'autoUpdate',
      injectRegister: null, // registered in main.ts, after the page has loaded
      manifest: {
        name: 'Zeměkvíz',
        short_name: 'Zeměkvíz',
        description: 'Rodinný zeměpisný kvíz',
        lang: 'cs',
        display: 'standalone',
        orientation: 'portrait',
        background_color: '#12363f',
        theme_color: '#12363f',
        icons: [
          { src: '/icon-192.png', sizes: '192x192', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png' },
          { src: '/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
        ],
      },
      workbox: { globPatterns: ['**/*.{html,js,css,svg,webp,png}'] },
    }),
  ],
})
