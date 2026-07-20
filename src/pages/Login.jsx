import React, { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiMail, FiLock, FiUser, FiEye, FiEyeOff } from 'react-icons/fi'
import toast from 'react-hot-toast'
import PageLayout from '../components/layout/PageLayout'
import { useAuth } from '../context/AuthContext'

export default function Login() {
  const [tab, setTab] = useState('login')
  const [showPass, setShowPass] = useState(false)
  const [loading, setLoading] = useState(false)
  const [form, setForm] = useState({ email: '', password: '', name: '' })
  const { signIn, signUp } = useAuth()
  const navigate = useNavigate()

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    if (tab === 'login') {
      const { error } = await signIn(form.email, form.password)
      if (error) toast.error(error.message || 'Login failed')
      else { toast.success('Welcome back! ✨'); navigate('/profile') }
    } else {
      if (!form.name.trim()) { toast.error('Name is required'); setLoading(false); return }
      const { error } = await signUp(form.email, form.password, form.name)
      if (error) toast.error(error.message || 'Sign up failed')
      else toast.success('Account created! Please check your email to verify.')
    }
    setLoading(false)
  }

  return (
    <PageLayout>
      <Helmet><title>{tab === 'login' ? 'Login' : 'Register'} – ClothHouse</title></Helmet>
      <div className="min-h-[80vh] flex items-center justify-center py-16 bg-gradient-to-br from-ivory via-cream to-blush/40">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md mx-4"
        >
          <div className="glass-card p-8 shadow-luxury">
            {/* Logo */}
            <div className="text-center mb-8">
              <div className="w-14 h-14 bg-brown rounded-full flex items-center justify-center mx-auto mb-3 shadow-card">
                <span className="text-cream font-serif font-bold text-2xl">C</span>
              </div>
              <h1 className="font-serif text-2xl text-dark-text">ClothHouse</h1>
              <p className="font-sans text-xs text-dark-text/50 mt-1">Your premium clothing destination</p>
            </div>

            {/* Tabs */}
            <div className="flex bg-blush rounded-full p-1 mb-8">
              {['login', 'register'].map(t => (
                <button
                  key={t}
                  onClick={() => setTab(t)}
                  className={`flex-1 py-2 rounded-full text-sm font-sans transition-all capitalize ${
                    tab === t ? 'bg-white shadow-sm text-dark-text font-medium' : 'text-dark-text/50'
                  }`}
                >
                  {t === 'login' ? 'Sign In' : 'Register'}
                </button>
              ))}
            </div>

            <form onSubmit={handleSubmit} className="space-y-4">
              {tab === 'register' && (
                <div className="relative">
                  <FiUser className="absolute left-3.5 top-3.5 text-dark-text/30" size={16} />
                  <input name="name" value={form.name} onChange={handleChange} placeholder="Full Name"
                    className="luxury-input pl-10" required={tab === 'register'} />
                </div>
              )}
              <div className="relative">
                <FiMail className="absolute left-3.5 top-3.5 text-dark-text/30" size={16} />
                <input name="email" type="email" value={form.email} onChange={handleChange} placeholder="Email Address"
                  className="luxury-input pl-10" required />
              </div>
              <div className="relative">
                <FiLock className="absolute left-3.5 top-3.5 text-dark-text/30" size={16} />
                <input name="password" type={showPass ? 'text' : 'password'} value={form.password}
                  onChange={handleChange} placeholder="Password" className="luxury-input pl-10 pr-10" required />
                <button type="button" onClick={() => setShowPass(!showPass)}
                  className="absolute right-3.5 top-3.5 text-dark-text/30 hover:text-brown">
                  {showPass ? <FiEyeOff size={16} /> : <FiEye size={16} />}
                </button>
              </div>
              <button type="submit" disabled={loading}
                className="btn-gold w-full py-3.5 text-base disabled:opacity-60">
                {loading ? 'Please wait...' : tab === 'login' ? 'Sign In' : 'Create Account'}
              </button>
            </form>

            <p className="text-center font-sans text-xs text-dark-text/50 mt-6">
              {tab === 'login' ? "Don't have an account?" : 'Already have an account?'}{' '}
              <button onClick={() => setTab(tab === 'login' ? 'register' : 'login')}
                className="text-brown hover:underline font-medium">
                {tab === 'login' ? 'Register' : 'Sign In'}
              </button>
            </p>
            <p className="text-center font-sans text-xs text-dark-text/30 mt-4">
              <Link to="/" className="hover:text-brown">Continue shopping as guest</Link>
            </p>
          </div>
        </motion.div>
      </div>
    </PageLayout>
  )
}



