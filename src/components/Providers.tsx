'use client'

import { ReactNode, useEffect, useState } from 'react'
import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { ThemeProvider, createTheme } from '@mui/material/styles'
import CssBaseline from '@mui/material/CssBaseline'
import { AuthProvider } from '@/contexts/AuthContext'
import Layout from '@/components/Layout'
import { registerServiceWorker } from '@/lib/pwaClient'

const theme = createTheme({
  palette: {
    primary: {
      main: '#0C2E66',
      light: '#1A4A96',
      dark: '#081E45',
    },
    secondary: {
      main: '#1E9B45',
      light: '#3CB85F',
      dark: '#157A34',
    },
    background: {
      default: '#F4F7FB',
      paper: '#FFFFFF',
    },
  },
  typography: {
    fontFamily: 'var(--font-inter), "Segoe UI", sans-serif',
    h4: {
      fontWeight: 700,
    },
    h5: {
      fontWeight: 600,
    },
    h6: {
      fontWeight: 600,
    },
  },
})

export default function Providers({ children }: { children: ReactNode }) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1,
          },
        },
      })
  )

  useEffect(registerServiceWorker, [])

  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider theme={theme}>
        <CssBaseline />
        <AuthProvider>
          <Layout>{children}</Layout>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  )
}
