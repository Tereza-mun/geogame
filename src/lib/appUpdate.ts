import { registerSW } from 'virtual:pwa-register'

type Listener = (ready: boolean) => void

let updateSW: ((reloadPage?: boolean) => Promise<void>) | null = null
let ready = false
const listeners = new Set<Listener>()

function notify() {
  for (const listener of listeners) listener(ready)
}

function watchForUpdates(registration: ServiceWorkerRegistration | undefined) {
  if (!registration) return
  const check = () => {
    registration.update().catch(() => {})
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') check()
  })
  window.addEventListener('pageshow', check)
  // A home-screen app can stay open, so look again while it is in use.
  window.setInterval(check, 15 * 60 * 1000)
}

export function onUpdateReady(listener: Listener) {
  listeners.add(listener)
  listener(ready)
  return () => {
    listeners.delete(listener)
  }
}

export function applyUpdate() {
  return updateSW?.(true) ?? Promise.resolve()
}

export function startAppUpdates() {
  if (!import.meta.env.PROD || !('serviceWorker' in navigator)) return
  updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      ready = true
      notify()
    },
    onRegisteredSW(_url, registration) {
      watchForUpdates(registration)
    },
  })
}
