'use client'

import { useAuth } from '@/contexts/AuthContext'
import { landingPath } from '@/lib/roles'
import { ReactNode, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, CircularProgress } from '@mui/material'

interface AdminRouteProps {
  children: ReactNode
}

const AdminRoute = ({ children }: AdminRouteProps) => {
  const { isAuthenticated, user, ready } = useAuth()
  const router = useRouter()

  useEffect(() => {
    if (!ready) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    if (user?.role === 'PARENT') {
      router.replace('/roditelj')
      return
    }
    if (user?.role !== 'ADMIN') {
      router.replace(landingPath(user?.role))
    }
  }, [ready, isAuthenticated, user, router])

  if (!ready || !isAuthenticated || user?.role !== 'ADMIN') {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return <>{children}</>
}

export default AdminRoute
