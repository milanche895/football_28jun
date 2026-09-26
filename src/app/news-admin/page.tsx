'use client'

import ProtectedRoute from '@/components/ProtectedRoute'
import NewsAdmin from '@/views/NewsAdmin'

export default function NewsAdminPage() {
  return (
    <ProtectedRoute>
      <NewsAdmin />
    </ProtectedRoute>
  )
}
