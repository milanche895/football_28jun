'use client'

import ParentRoute from '@/components/ParentRoute'
import ParentPortal from '@/views/ParentPortal'

export default function ParentPage() {
  return (
    <ParentRoute>
      <ParentPortal />
    </ParentRoute>
  )
}
