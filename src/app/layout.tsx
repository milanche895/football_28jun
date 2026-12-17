import type { Metadata, Viewport } from 'next'
import { Inter } from 'next/font/google'
import Providers from '@/components/Providers'
import './globals.css'

const inter = Inter({
  subsets: ['latin', 'latin-ext', 'cyrillic'],
  display: 'swap',
  variable: '--font-inter',
})

export const metadata: Metadata = {
  title: 'Фудбалска Школа 28. Јун - Грачаница',
  description:
    'Школа фудбала 28. Јун из Грачанице. Тренинзи у Спортском центру, узрасне групе и пријава детета.',
  appleWebApp: { capable: true, title: '28. Јун', statusBarStyle: 'default' },
}

export const viewport: Viewport = {
  themeColor: '#0C2E66',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="sr" className={inter.variable}>
      <body className={inter.className}>
        <Providers>{children}</Providers>
      </body>
    </html>
  )
}
