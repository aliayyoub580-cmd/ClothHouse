import React, { useEffect, useMemo, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiUser, FiPackage, FiLogOut, FiTruck } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'
import { useAuth } from '../context/AuthContext'

const statusColor = {
  Pending: 'bg-blush text-brown',
  'Payment Review': 'bg-blue-100 text-blue-700',
  Confirmed: 'bg-green-100 text-green-700',
  Processing: 'bg-purple-100 text-purple-700',
  Shipped: 'bg-cyan-100 text-cyan-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}

const paymentColor = {
  Pending: 'bg-blush text-brown',
  'Under Review': 'bg-blue-100 text-blue-700',
  Verified: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Pending Collection': 'bg-orange-100 text-orange-700',
  Collected: 'bg-emerald-100 text-emerald-700',
}

const userPaymentLabel = (order) => {
  if (order.payment_status === 'Under Review') return 'Payment Under Review'
  if (order.payment_status === 'Verified') return 'Payment Verified'
  if (order.payment_status === 'Rejected') return 'Payment Rejected'
  if (order.payment_status === 'Pending Collection') return 'COD — Awaiting Collection'
  return order.payment_status || 'Pending'
}

export default function Profile() {
  const { user, signOut, loading } = useAuth()
  const [orders, setOrders] = useState([])
  const [ordersLoading, setOrdersLoading] = useState(true)

  useEffect(() => {
    const loadOrders = async () => {
      if (!user?.email && !user?.id) return
      setOrdersLoading(true)
      try {
        const params = new URLSearchParams()
        if (user.email) params.set('email', user.email)
        if (typeof user.id === 'string') params.set('user_id', user.id)
        const { data } = await axios.get(`/api/orders/customer?${params.toString()}`)
        setOrders(data || [])
      } catch (err) {
        toast.error(err.response?.data?.message || 'Unable to load your orders')
      } finally {
        setOrdersLoading(false)
      }
    }
    loadOrders()
  }, [user?.email, user?.id])

  const stats = useMemo(() => {
    const pending = orders.filter(o => ['Pending', 'Payment Review'].includes(o.status)).length
    const delivered = orders.filter(o => o.status === 'Delivered').length
    return [
      { label: 'Total Orders', val: orders.length },
      { label: 'Pending', val: pending },
      { label: 'Delivered', val: delivered },
    ]
  }, [orders])

  if (loading) return (
    <div className="min-h-screen flex items-center justify-center bg-cream">
      <div className="w-8 h-8 border-2 border-brown border-t-transparent rounded-full animate-spin" />
    </div>
  )
  if (!user) return <Navigate to="/login" />

  return (
    <PageLayout>
      <Helmet><title>My Account — ClothHouse</title></Helmet>
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>

          {/* Profile card */}
          <div className="glass-card p-7 mb-7">
            <div className="flex items-center gap-4 mb-6">
              <div className="w-14 h-14 bg-gradient-to-br from-brown to-brown-dark rounded-full flex items-center justify-center flex-shrink-0">
                <FiUser size={24} className="text-cream" />
              </div>
              <div>
                <h1 className="font-serif text-2xl text-dark-text">
                  {user.full_name || user.user_metadata?.full_name || 'Welcome Back'}
                </h1>
                <p className="font-sans text-sm text-dark-text/45 mt-0.5">{user.email}</p>
              </div>
            </div>
            <div className="grid grid-cols-3 gap-4 pt-5 border-t border-border">
              {stats.map(s => (
                <div key={s.label} className="text-center">
                  <div className="font-serif text-2xl font-semibold text-brown">{s.val}</div>
                  <div className="font-sans text-xs text-dark-text/45 mt-1">{s.label}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Orders */}
          <div className="bg-white rounded-2xl p-6 shadow-card mb-6">
            <div className="flex items-center gap-2.5 mb-6">
              <FiPackage size={18} className="text-brown" />
              <h2 className="font-serif text-xl text-dark-text">Order History</h2>
            </div>

            {ordersLoading ? (
              <div className="text-center py-10">
                <div className="w-7 h-7 border-2 border-brown border-t-transparent rounded-full animate-spin mx-auto mb-3" />
                <p className="font-sans text-sm text-dark-text/40">Loading your orders…</p>
              </div>
            ) : orders.length === 0 ? (
              <div className="text-center py-10">
                <p className="font-sans text-sm text-dark-text/40 mb-4">No orders yet. Start your shopping journey!</p>
                <a href="/collection" className="btn-gold inline-block px-6 py-2.5 text-sm">Shop Now</a>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => (
                  <div key={order.id} className="border border-border rounded-2xl p-4 bg-cream/30">
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-3 mb-3">
                      <div>
                        <p className="font-sans text-sm font-semibold text-dark-text">{order.id}</p>
                        <p className="font-sans text-xs text-dark-text/40 mt-0.5">
                          {new Date(order.created_at).toLocaleString('en-PK', { dateStyle: 'medium', timeStyle: 'short' })}
                        </p>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span className={`text-xs font-sans px-3 py-1 rounded-full ${statusColor[order.status] || 'bg-blush text-brown'}`}>{order.status}</span>
                        <span className={`text-xs font-sans px-3 py-1 rounded-full ${paymentColor[order.payment_status] || 'bg-blush text-brown'}`}>{userPaymentLabel(order)}</span>
                      </div>
                    </div>

                    <div className="space-y-1 mb-3">
                      {(order.items || []).map((item) => (
                        <div key={item.id} className="flex justify-between gap-3 text-xs font-sans text-dark-text/55">
                          <span className="flex-1 min-w-0 truncate">
                            {item.product_name} × {item.quantity}
                            {item.selected_size && <span className="text-brown ml-1">({item.selected_size})</span>}
                          </span>
                          <span className="whitespace-nowrap">PKR {Number((item.price || 0) * (item.quantity || 1)).toLocaleString()}</span>
                        </div>
                      ))}
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-t border-border pt-3">
                      <p className="font-sans text-sm font-bold text-brown">PKR {Number(order.total || 0).toLocaleString()}</p>
                      {order.tracking_id && (
                        <p className="flex items-center gap-1.5 font-sans text-xs text-dark-text/60">
                          <FiTruck size={12} className="text-brown" />
                          Tracking: <span className="font-semibold text-dark-text">{order.tracking_id}</span>
                        </p>
                      )}
                    </div>

                    {order.payment_status === 'Rejected' && order.payment_rejection_reason && (
                      <div className="mt-3 bg-red-50 border border-red-100 rounded-xl p-3">
                        <p className="font-sans text-xs font-semibold text-red-600 mb-1">Payment Rejected</p>
                        <p className="font-sans text-xs text-red-500">{order.payment_rejection_reason}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          <button
            onClick={signOut}
            className="flex items-center gap-2 text-sm font-sans text-dark-text/40 hover:text-red-500 transition-colors"
          >
            <FiLogOut size={14} /> Sign Out
          </button>
        </motion.div>
      </div>
    </PageLayout>
  )
}
