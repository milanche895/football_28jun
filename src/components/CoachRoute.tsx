'use client'

import { useAuth } from '@/contexts/AuthContext'
import { isCoachingStaff, landingPath } from '@/lib/roles'
import { ReactNode, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Box, CircularProgress } from '@mui/material'

interface CoachRouteProps {
  children: ReactNode
}

const CoachRoute = ({ children }: CoachRouteProps) => {
  const { isAuthenticated, user, ready } = useAuth()
  const router = useRouter()
  const allowed = isCoachingStaff(user?.role)

  useEffect(() => {
    if (!ready) return
    if (!isAuthenticated) {
      router.replace('/login')
      return
    }
    if (user && !allowed) {
      router.replace(landingPath(user.role))
    }
  }, [ready, isAuthenticated, user, allowed, router])

  if (!ready || !isAuthenticated || !allowed) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    )
  }

  return <>{children}</>
}

export default CoachRoute
