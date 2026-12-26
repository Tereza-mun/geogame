<script setup lang="ts">
import CurrencyIcon from './CurrencyIcon.vue'
import type { Mode } from '../game/types'

defineProps<{ mode: Mode; iconClass?: string }>()
</script>

<template>
  <svg v-if="mode === 'flag'" viewBox="0 0 48 48" :class="iconClass" aria-hidden="true">
    <path fill="#fffdf7" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
    <path fill="#e4572e" d="M12 19.6c5.5-3.2 11.5.8 17.5-.8C34 17.6 38 16 42 17.4v8c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2z" />
    <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" d="M12 11c5.5-3.6 11.5.6 17.5-1.2C34 8.4 38 6.6 42 8.2v17.2c-4-1.6-8 .2-12.5 1.6C23.5 28.8 17.5 24.6 12 28.2" />
    <path fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" d="M12 7.5v33" />
  </svg>
  <svg v-else-if="mode === 'capital'" viewBox="0 0 48 48" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.75" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path fill="#e4572e" d="M24 5 45 15.5H3z" />
    <path d="M6.5 15.5v2a2 2 0 0 0 2 2h31a2 2 0 0 0 2-2v-2M11 19.5V35M17.5 19.5V35M24 19.5V35M30.5 19.5V35M37 19.5V35M6.5 38.5V37a2 2 0 0 1 2-2h31a2 2 0 0 1 2 2v1.5" />
    <rect x="3" y="38.5" width="42" height="5" rx="1.5" />
  </svg>
  <svg v-else-if="mode === 'map'" viewBox="0 0 48 48" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path d="M6 34.5 16 30l8 4.5 8-4.5 10 4.5" />
    <path d="M6 34.5V39l10-4.5 8 4.5 8-4.5 10 4.5V39" />
    <path fill="#e4572e" d="M24 28.5c-6.2-7.2-9-11.2-9-15.2a9 9 0 0 1 18 0c0 4-2.8 8-9 15.2z" />
    <circle cx="24" cy="13.2" r="3.1" fill="#fffdf7" stroke="none" />
  </svg>
  <CurrencyIcon v-else-if="mode === 'currency'" :icon-class="iconClass" />
  <svg v-else-if="mode === 'language'" viewBox="0 0 48 48" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path fill="#e4572e" d="M10 12.5h20.5A5.5 5.5 0 0 1 36 18v9.5a5.5 5.5 0 0 1-5.5 5.5H22l-7.5 6v-6H10A5.5 5.5 0 0 1 4.5 27.5V18A5.5 5.5 0 0 1 10 12.5z" />
    <path fill="#fffdf7" d="M24.5 18.5h13A4.5 4.5 0 0 1 42 23v7a4.5 4.5 0 0 1-4.5 4.5H33l-5 4v-4h-3.5A4.5 4.5 0 0 1 20 30v-7a4.5 4.5 0 0 1 4.5-4.5z" />
  </svg>
  <svg v-else-if="mode === 'neighbors'" viewBox="0 0 24 24" :class="iconClass" aria-hidden="true">
    <path fill="#e4572e" d="M13.65 5.65h7.7v5.7h-5.7v-2h-2z" />
    <path fill="currentColor" stroke="currentColor" stroke-width="0.55" stroke-linejoin="round" d="M22 12V5H10V2H2v10.748c.465.152.754.909 1.582 1.252 1.53.635 2.904-1.013 3.351-1.333.805-.577 1.272 2.283 2.067 2.226 1.807-.128 2.236.182 2.293.77a2.26 2.26 0 0 0 1.803 2.133 2.289 2.289 0 0 1 1.676.98c.384.496 2.562.114 2.873 1.683a2 2 0 0 0 1.684 1.513 4.97 4.97 0 0 0 1.665-.096c.014-.014 0-7.876 0-7.876H19v-2zm-15.648-.146c-.097.069-.23.184-.39.328a3.07 3.07 0 0 1-1.665.962.849.849 0 0 1-.332-.068 1.936 1.936 0 0 1-.652-.535A5.462 5.462 0 0 0 3 12.22V3h6v3h4v3H7v2.614a1.365 1.365 0 0 0-.648.24zM20 15v5.998l-.178.002a2.668 2.668 0 0 1-.31-.011 1.025 1.025 0 0 1-.887-.725c-.334-1.687-1.92-1.99-2.774-2.154a7.544 7.544 0 0 1-.378-.078 3.282 3.282 0 0 0-2.188-1.218 1.23 1.23 0 0 1-.997-1.247c-.166-1.702-1.968-1.702-2.56-1.702a10 10 0 0 0-.479.012c-.103-.168-.23-.427-.316-.601A4.028 4.028 0 0 0 8 11.896V10h7v5zm-2-4v3h-2V9h-2V6h7v5z" />
  </svg>
  <svg v-else-if="mode === 'continent'" viewBox="0 0 48 48" :class="iconClass" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <circle cx="24" cy="24" r="16" />
    <path d="M8.5 24h31M24 8.5c4.2 4.4 6.4 9.6 6.4 15.5S28.2 35.1 24 39.5C19.8 35.1 17.6 29.9 17.6 24S19.8 12.9 24 8.5" />
    <path fill="#e4572e" stroke="none" d="M18.2 16.2c2.4-1.1 4.2.2 5.4 1.8 1.4-2.2 3.8-2.6 5.6-1.2 1.2 2.4-.2 4.2-1.8 5.2-2.2.6-4.4-.4-5.8-1.8-1.6.8-3.2.2-3.4-1.6.2-1.2.8-1.8 0-2.4z" />
  </svg>
  <svg v-else viewBox="0 0 48 48" :class="iconClass" fill="none" stroke-width="4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
    <path stroke="currentColor" d="M6 15h7c10 0 12 18 22 18h6m-6-6 6 6-6 6" />
    <path stroke="#e4572e" d="M6 33h7c3 0 5.5-1.7 7.5-4M27 19c2-2.3 4.5-4 8-4h6m-6-6 6 6-6 6" />
  </svg>
</template>
