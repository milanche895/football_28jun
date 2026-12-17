'use client'

import { useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, CircularProgress } from '@mui/material'
import { useAuth } from '@/contexts/AuthContext'
import { landingPath } from '@/lib/roles'

// Одавде се отвара инсталирана апликација: свако иде на своју страницу.
export default function StartPage() {
  const { isAuthenticated, user, ready } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!ready) return
    router.replace(isAuthenticated ? landingPath(user?.role) : '/login')
  }, [ready, isAuthenticated, user, router])

  return (
    <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
      <CircularProgress />
    </Box>
  )
}
