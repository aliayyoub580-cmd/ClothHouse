import React from 'react'
import { Navigate } from 'react-router-dom'
import { useAdminAuth } from '../../context/AdminAuthContext'

export default function AdminProtectedRoute({ children }) {
  const { admin, loading } = useAdminAuth()
  if (loading) return (
    <div className="min-h-screen bg-gray-950 flex items-center justify-center">
      <div className="w-10 h-10 border-2 border-plum border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!admin) return <Navigate to="/admin/login" replace />
  return children
}



