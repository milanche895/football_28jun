'use client'

import ProtectedRoute from '@/components/ProtectedRoute'
import Fees from '@/views/Fees'

export default function FeesPage() {
  return (
    <ProtectedRoute>
      <Fees />
    </ProtectedRoute>
  )
}
