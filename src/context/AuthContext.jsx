import React, { createContext, useContext, useEffect, useState } from 'react'

const AuthContext = createContext()

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    // Support both new and legacy (gw_) keys for backward compatibility
    const storedUser = localStorage.getItem('ch_user') || localStorage.getItem('gw_user')
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser)
        setUser(parsed)
        // Migrate legacy key to new key
        if (!localStorage.getItem('ch_user')) {
          localStorage.setItem('ch_user', storedUser)
          localStorage.removeItem('gw_user')
        }
      } catch {}
    }
    setLoading(false)
  }, [])

  const signIn = async (email, password) => {
    if (!email || !password) {
      return { data: null, error: { message: 'Please enter your email and password' } }
    }

    if (email === 'admin@gmail.com' && password === 'admin123') {
      return { data: null, error: { message: 'Use the admin login page for admin access.' } }
    }

    const demoUser = {
      id: Date.now(),
      email,
      full_name: email.split('@')[0],
      role: 'customer',
    }
    localStorage.setItem('ch_user', JSON.stringify(demoUser))
    localStorage.removeItem('gw_user')
    setUser(demoUser)
    return { data: { user: demoUser }, error: null }
  }

  const signUp = async (email, password, fullName) => {
    if (!email || !password || !fullName) {
      return { data: null, error: { message: 'Please fill in all fields' } }
    }

    if (email === 'admin@gmail.com' && password === 'admin123') {
      return { data: null, error: { message: 'Use the admin login page for admin access.' } }
    }

    const demoUser = {
      id: Date.now(),
      email,
      full_name: fullName,
      role: 'customer',
    }
    localStorage.setItem('ch_user', JSON.stringify(demoUser))
    localStorage.removeItem('gw_user')
    setUser(demoUser)
    return { data: { user: demoUser }, error: null }
  }

  const signOut = async () => {
    localStorage.removeItem('ch_user')
    localStorage.removeItem('gw_user')
    setUser(null)
  }

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signUp, signOut }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)



