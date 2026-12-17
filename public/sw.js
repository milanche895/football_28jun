// Service worker: само обавештења. Ништа се не кешира, па корисник увек добија свежу верзију.

self.addEventListener('install', () => self.skipWaiting())

self.addEventListener('activate', (event) => event.waitUntil(self.clients.claim()))

self.addEventListener('push', (event) => {
  let data = {}
  try {
    data = event.data ? event.data.json() : {}
  } catch {
    data = { body: event.data.text() }
  }

  event.waitUntil(
    self.registration.showNotification(data.title || 'Школа фудбала 28. Јун', {
      body: data.body || '',
      icon: '/icons/icon-192.png',
      data: { url: data.url || '/roditelj' },
    })
  )
})

self.addEventListener('notificationclick', (event) => {
  event.notification.close()
  const url = new URL(event.notification.data?.url || '/roditelj', self.location.origin).href

  event.waitUntil(
    (async () => {
      const windows = await self.clients.matchAll({ type: 'window', includeUncontrolled: true })
      for (const client of windows) {
        try {
          const moved = await client.navigate(url)
          if (moved) return moved.focus()
        } catch {
          // Прозор који овај worker не контролише не може да се преусмери.
        }
      }
      return self.clients.openWindow(url)
    })()
  )
})
