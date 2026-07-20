import React, { createContext, useContext, useState, useEffect } from 'react'
import axios from 'axios'

const DEMO_ADMIN = {
  id: 1,
  email: 'admin@gmail.com',
  name: 'Admin',
}

const AdminAuthContext = createContext()

export function AdminAuthProvider({ children }) {
  const [admin, setAdmin] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Support both new and legacy (gw_) keys for backward compatibility
    const token = localStorage.getItem('ch_admin_token') || localStorage.getItem('gw_admin_token')
    const stored = localStorage.getItem('ch_admin') || localStorage.getItem('gw_admin')
    if (token && stored) {
      try {
        setAdmin(JSON.parse(stored))
        axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
        // Migrate legacy keys to new keys
        if (!localStorage.getItem('ch_admin_token')) {
          localStorage.setItem('ch_admin_token', token)
          localStorage.setItem('ch_admin', stored)
          localStorage.removeItem('gw_admin_token')
          localStorage.removeItem('gw_admin')
        }
      } catch {}
    }
    setLoading(false)
  }, [])

  const adminLogin = async (email, password) => {
    try {
      const { data } = await axios.post('/api/admin/login', { email, password })
      const { token, admin: adminData } = data
      localStorage.setItem('ch_admin_token', token)
      localStorage.setItem('ch_admin', JSON.stringify(adminData))
      // Remove any legacy keys
      localStorage.removeItem('gw_admin_token')
      localStorage.removeItem('gw_admin')
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`
      setAdmin(adminData)
      return { success: true }
    } catch (err) {
      const message = err.response?.data?.message || 'Login failed'
      return { success: false, error: message }
    }
  }

  const adminLogout = () => {
    localStorage.removeItem('ch_admin_token')
    localStorage.removeItem('ch_admin')
    localStorage.removeItem('gw_admin_token')
    localStorage.removeItem('gw_admin')
    delete axios.defaults.headers.common['Authorization']
    setAdmin(null)
  }

  return (
    <AdminAuthContext.Provider value={{ admin, loading, adminLogin, adminLogout }}>
      {children}
    </AdminAuthContext.Provider>
  )
}

export const useAdminAuth = () => useContext(AdminAuthContext)



