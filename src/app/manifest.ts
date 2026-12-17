import type { MetadataRoute } from 'next'

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: '/',
    name: 'Школа фудбала 28. Јун',
    short_name: '28. Јун',
    description: 'Апликација школе фудбала: обавештења, тренинзи и чланарине.',
    lang: 'sr',
    start_url: '/start',
    scope: '/',
    display: 'standalone',
    background_color: '#FFFFFF',
    theme_color: '#0C2E66',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
      { src: '/icons/maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  }
}
