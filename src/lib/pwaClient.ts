import apiClient from '../api/client'

export type InstallPromptEvent = Event & {
  prompt: () => Promise<void>
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>
}

let installPrompt: InstallPromptEvent | null = null
const listeners = new Set<() => void>()

function setInstallPrompt(value: InstallPromptEvent | null) {
  installPrompt = value
  listeners.forEach((listener) => listener())
}

// Прегледач може да понуди инсталацију пре него што се портал прикаже, зато се догађај чува овде.
if (typeof window !== 'undefined') {
  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault()
    setInstallPrompt(event as InstallPromptEvent)
  })
  window.addEventListener('appinstalled', () => setInstallPrompt(null))
}

export const installStore = {
  subscribe(listener: () => void) {
    listeners.add(listener)
    return () => {
      listeners.delete(listener)
    }
  },
  get: () => installPrompt,
  async install() {
    const event = installPrompt
    if (!event) return
    await event.prompt()
    await event.userChoice
    setInstallPrompt(null)
  },
}

export function registerServiceWorker() {
  if ('serviceWorker' in navigator) {
    navigator.serviceWorker.register('/sw.js').catch((error) => console.error('Service worker', error))
  }
}

export function pushSupported() {
  return 'serviceWorker' in navigator && 'PushManager' in window && 'Notification' in window
}

export function isStandalone() {
  return (
    window.matchMedia('(display-mode: standalone)').matches ||
    (navigator as Navigator & { standalone?: boolean }).standalone === true
  )
}

export function isIos() {
  return (
    /iphone|ipad|ipod/i.test(navigator.userAgent) ||
    // iPad се представља као Mac.
    (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
  )
}

export async function getPushKey() {
  const response = await apiClient.get<{ publicKey: string | null }>('/api/push')
  return response.data.publicKey
}

async function currentSubscription() {
  const registration = await navigator.serviceWorker.getRegistration()
  return (await registration?.pushManager.getSubscription()) ?? null
}

function keyBytes(base64Url: string) {
  const base64 = (base64Url + '='.repeat((4 - (base64Url.length % 4)) % 4)).replace(/-/g, '+').replace(/_/g, '/')
  return Uint8Array.from(window.atob(base64), (char) => char.charCodeAt(0))
}

// Поново пријављује постојећу претплату за тренутног родитеља.
export async function syncPush() {
  if (!pushSupported() || Notification.permission !== 'granted') return false
  const subscription = await currentSubscription()
  if (!subscription) return false
  await apiClient.post('/api/push', subscription.toJSON())
  return true
}

export async function enablePush(publicKey: string) {
  // Мора прво, директно на клик (услов на iPhone-у).
  const permission = await Notification.requestPermission()
  if (permission !== 'granted') return false
  await navigator.serviceWorker.register('/sw.js')
  const registration = await navigator.serviceWorker.ready
  const subscription =
    (await registration.pushManager.getSubscription()) ??
    (await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: keyBytes(publicKey),
    }))
  await apiClient.post('/api/push', subscription.toJSON())
  return true
}

export async function disablePush() {
  try {
    if (!pushSupported()) return
    const subscription = await currentSubscription()
    if (!subscription) return
    await apiClient
      .delete('/api/push', { data: { endpoint: subscription.endpoint }, timeout: 4000 })
      .catch(() => undefined)
    await subscription.unsubscribe()
  } catch (error) {
    console.error('Искључивање обавештења', error)
  }
}
