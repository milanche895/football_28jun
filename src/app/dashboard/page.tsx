'use client'

import AdminRoute from '@/components/AdminRoute'
import Dashboard from '@/views/Dashboard'

export default function DashboardPage() {
  return (
    <AdminRoute>
      <Dashboard />
    </AdminRoute>
  )
}
