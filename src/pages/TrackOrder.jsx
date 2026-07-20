import React, { useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { Link, useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiCopy, FiPackage, FiPhone, FiSearch, FiTruck, FiX, FiAlertCircle,
  FiCheckCircle,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'

const orderStatusColor = {
  Pending: 'bg-blush text-brown',
  'Payment Review': 'bg-blue-100 text-blue-700',
  Confirmed: 'bg-green-100 text-green-700',
  Processing: 'bg-purple-100 text-purple-700',
  Shipped: 'bg-cyan-100 text-cyan-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}

const paymentStatusColor = {
  Pending: 'bg-blush text-brown',
  'Under Review': 'bg-blue-100 text-blue-700',
  Verified: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Pending Collection': 'bg-orange-100 text-orange-700',
  Collected: 'bg-emerald-100 text-emerald-700',
}

const methodLabel = (method) => ({
  jazzcash: 'JazzCash',
  easypaisa: 'EasyPaisa',
  bank_transfer: 'Bank Transfer',
  cash_on_delivery: 'Cash on Delivery',
}[method] || method || 'Unknown')

const timelineSteps = ['Pending', 'Payment Verified', 'Confirmed', 'Processing', 'Shipped', 'Delivered']
const statusOrder = ['Pending', 'Payment Review', 'Confirmed', 'Processing', 'Shipped', 'Delivered']

const paymentLabel = (order) => {
  if (order.payment_status === 'Under Review') return 'Payment Under Review'
  if (order.payment_status === 'Pending Collection') return 'COD / Pending Collection'
  if (order.payment_status === 'Verified') return 'Payment Verified'
  if (order.payment_status === 'Rejected') return 'Payment Rejected'
  return order.payment_status || 'Pending'
}

export default function TrackOrder() {
  const [searchParams] = useSearchParams()
  const [form, setForm] = useState({
    order_id: searchParams.get('order_id') || '',
    phone: '',
  })
  const [order, setOrder] = useState(null)
  const [loading, setLoading] = useState(false)
  const [cancelOpen, setCancelOpen] = useState(false)
  const [cancelling, setCancelling] = useState(false)
  const [searched, setSearched] = useState(false)

  const canCancel = order && ['Pending', 'Payment Review'].includes(order.status)

  const timelineState = useMemo(() => {
    if (!order) return {}
    const orderIndex = statusOrder.indexOf(order.status)
    return timelineSteps.reduce((acc, step) => {
      if (order.status === 'Cancelled') {
        acc[step] = step === 'Pending' ? 'done' : 'disabled'
      } else if (step === 'Payment Verified') {
        acc[step] = order.payment_status === 'Verified' || order.payment_status === 'Collected' ? 'done' : 'pending'
      } else {
        acc[step] = orderIndex >= statusOrder.indexOf(step) ? 'done' : 'pending'
      }
      return acc
    }, {})
  }, [order])

  const copyText = async (text, label) => {
    try {
      await navigator.clipboard.writeText(text)
      toast.success(`${label} copied`)
    } catch {
      toast.error(`Unable to copy ${label.toLowerCase()}`)
    }
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    setSearched(true)
    setOrder(null)
    try {
      const { data } = await axios.post('/api/orders/track', {
        order_id: form.order_id.trim(),
        phone: form.phone.trim(),
      })
      setOrder(data.order)
      toast.success('Order found')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to track order')
    } finally {
      setLoading(false)
    }
  }

  const confirmCancel = async () => {
    if (!order) return
    setCancelling(true)
    try {
      const { data } = await axios.patch(`/api/orders/${order.id}/cancel`, { phone: form.phone.trim() })
      setOrder(data.order)
      setCancelOpen(false)
      toast.success('Order cancelled')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to cancel order')
    } finally {
      setCancelling(false)
    }
  }

  return (
    <PageLayout>
      <Helmet>
        <title>Track Order — ClothHouse</title>
        <meta name="description" content="Track your ClothHouse order with your order ID and phone number." />
      </Helmet>

      <section className="bg-gradient-to-br from-ivory via-cream to-blush/40 py-14 border-b border-border">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <p className="section-subtitle mb-2">Order Tracking</p>
          <h1 className="section-title mb-3">Track Your ClothHouse Order</h1>
          <div className="gold-divider" />
          <p className="font-sans text-sm text-dark-text/55 max-w-xl mx-auto mt-4">
            Enter your Order ID and the phone number used at checkout to view your order status, payment details, and tracking information.
          </p>
        </div>
      </section>

      <section className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <form onSubmit={handleSubmit} className="glass-card p-5 md:p-6 shadow-luxury mb-8">
          <div className="grid grid-cols-1 md:grid-cols-[1fr_1fr_auto] gap-4 items-end">
            <div>
              <label className="block font-sans text-sm text-dark-text/70 mb-1.5">Order ID</label>
              <div className="relative">
                <FiPackage className="absolute left-3.5 top-3.5 text-dark-text/30" size={16} />
                <input
                  value={form.order_id}
                  onChange={(e) => setForm(prev => ({ ...prev, order_id: e.target.value }))}
                  className="luxury-input pl-10"
                  placeholder="GW-178..."
                  required
                />
              </div>
            </div>
            <div>
              <label className="block font-sans text-sm text-dark-text/70 mb-1.5">Phone Number</label>
              <div className="relative">
                <FiPhone className="absolute left-3.5 top-3.5 text-dark-text/30" size={16} />
                <input
                  value={form.phone}
                  onChange={(e) => setForm(prev => ({ ...prev, phone: e.target.value }))}
                  className="luxury-input pl-10"
                  placeholder="03XX-XXXXXXX"
                  required
                />
              </div>
            </div>
            <button type="submit" disabled={loading} className="btn-gold h-[50px] flex items-center justify-center gap-2 disabled:opacity-60">
              <FiSearch size={16} /> {loading ? 'Tracking...' : 'Track'}
            </button>
          </div>
        </form>

        {!order && searched && !loading && (
          <div className="bg-white border border-border rounded-2xl p-8 text-center shadow-card">
            <FiAlertCircle size={28} className="text-brown mx-auto mb-3" />
            <p className="font-serif text-2xl text-dark-text mb-2">No matching order found</p>
            <p className="font-sans text-sm text-dark-text/50">Please check both your Order ID and phone number.</p>
          </div>
        )}

        {order && (
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
            <div className="bg-white rounded-2xl shadow-card border border-border/70 p-5 md:p-6">
              <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4 mb-6">
                <div>
                  <p className="section-subtitle mb-2">Order Found</p>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h2 className="font-serif text-3xl text-dark-text">{order.id}</h2>
                    <button onClick={() => copyText(order.id, 'Order ID')} className="w-9 h-9 rounded-full border border-border text-brown hover:bg-blush flex items-center justify-center transition-colors" title="Copy Order ID">
                      <FiCopy size={15} />
                    </button>
                  </div>
                  <p className="font-sans text-xs text-dark-text/40 mt-1">{new Date(order.created_at).toLocaleString('en-PK')}</p>
                </div>
                <div className="flex flex-wrap gap-2">
                  <span className={`text-xs font-sans px-3 py-1.5 rounded-full ${orderStatusColor[order.status] || 'bg-blush text-brown'}`}>{order.status}</span>
                  <span className={`text-xs font-sans px-3 py-1.5 rounded-full ${paymentStatusColor[order.payment_status] || 'bg-blush text-brown'}`}>{paymentLabel(order)}</span>
                </div>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div>
                  <h3 className="font-serif text-xl text-dark-text mb-4">Ordered Products</h3>
                  <div className="space-y-3">
                    {(order.items || []).map((item) => (
                      <div key={item.id} className="flex gap-3 p-3 rounded-2xl bg-cream border border-border/60">
                        <img
                          src={item.product_image || item.product?.image || 'https://placehold.co/120x120/F0E8DC/4A3728?text=ClothHouse'}
                          alt={item.product_name}
                          className="w-20 h-20 rounded-xl object-contain bg-white p-2"
                        />
                        <div className="flex-1 min-w-0">
                          <p className="font-sans font-medium text-dark-text text-sm leading-snug">{item.product_name}</p>
                          <p className="font-sans text-xs text-dark-text/50 mt-1">Quantity: {item.quantity}</p>
                          <p className="font-sans text-xs text-dark-text/50">Price: PKR {Number(item.price || 0).toLocaleString()}</p>
                        </div>
                        <p className="font-sans text-sm font-semibold text-brown whitespace-nowrap">
                          PKR {Number((item.price || 0) * (item.quantity || 1)).toLocaleString()}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-serif text-xl text-dark-text mb-4">Delivery & Payment</h3>
                  <div className="space-y-3 font-sans text-sm">
                    <div className="flex justify-between gap-4"><span className="text-dark-text/50">Customer</span><span className="text-dark-text font-medium text-right">{order.customer_name}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-dark-text/50">Phone</span><span className="text-dark-text text-right">{order.phone}</span></div>
                    <div><span className="text-dark-text/50 block mb-1">Delivery Address</span><p className="text-dark-text bg-cream border border-border/60 rounded-xl p-3 text-sm">{order.address}, {order.city}</p></div>
                    <div className="flex justify-between gap-4"><span className="text-dark-text/50">Payment Method</span><span className="text-dark-text text-right">{methodLabel(order.payment_method)}</span></div>
                    <div className="flex justify-between gap-4"><span className="text-dark-text/50">Payment Status</span><span className="text-brown font-medium text-right">{paymentLabel(order)}</span></div>
                    <div className="flex justify-between gap-4 text-base border-t border-border pt-3"><span className="text-dark-text font-semibold">Total</span><span className="text-brown font-bold">PKR {Number(order.total || 0).toLocaleString()}</span></div>
                    {order.tracking_id && (
                      <div className="flex items-center justify-between gap-4 bg-blush/50 border border-border rounded-xl p-3">
                        <span className="flex items-center gap-2 text-dark-text/70"><FiTruck size={15} /> Tracking ID</span>
                        <span className="flex items-center gap-2 font-semibold text-dark-text">
                          {order.tracking_id}
                          <button onClick={() => copyText(order.tracking_id, 'Tracking ID')} className="text-brown hover:text-brown-dark"><FiCopy size={14} /></button>
                        </span>
                      </div>
                    )}
                    {order.payment_status === 'Rejected' && order.payment_rejection_reason && (
                      <div className="bg-red-50 border border-red-100 rounded-xl p-3">
                        <p className="font-sans text-xs font-semibold text-red-700 mb-1">Payment Rejected</p>
                        <p className="font-sans text-xs text-red-600">{order.payment_rejection_reason}</p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>

            <div className="bg-white rounded-2xl shadow-card border border-border/70 p-5 md:p-6">
              <h3 className="font-serif text-xl text-dark-text mb-5">Order Timeline</h3>
              <div className="grid grid-cols-1 md:grid-cols-6 gap-3">
                {timelineSteps.map((step) => {
                  const done = timelineState[step] === 'done'
                  return (
                    <div key={step} className={`rounded-2xl border p-4 text-center ${done ? 'border-brown/30 bg-blush/50' : 'border-border bg-cream'}`}>
                      <div className={`w-9 h-9 mx-auto mb-2 rounded-full flex items-center justify-center ${done ? 'bg-brown text-white' : 'bg-white text-dark-text/30 border border-border'}`}>
                        <FiCheckCircle size={16} />
                      </div>
                      <p className={`font-sans text-xs font-medium ${done ? 'text-brown' : 'text-dark-text/45'}`}>{step}</p>
                    </div>
                  )
                })}
              </div>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 justify-between">
              <Link to="/collection" className="btn-outline-gold text-center">Continue Shopping</Link>
              <button
                onClick={() => setCancelOpen(true)}
                disabled={!canCancel}
                className="px-6 py-3 rounded-full font-sans text-sm font-medium border border-red-200 text-red-600 hover:bg-red-50 disabled:opacity-40 disabled:cursor-not-allowed transition-colors"
              >
                {canCancel ? 'Cancel Order' : 'Cancellation Unavailable'}
              </button>
            </div>
          </motion.div>
        )}
      </section>

      <AnimatePresence>
        {cancelOpen && (
          <motion.div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-dark-text/60 backdrop-blur-sm" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-white rounded-2xl shadow-luxury border border-border p-6 max-w-md w-full">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div>
                  <h3 className="font-serif text-2xl text-dark-text">Cancel Order?</h3>
                  <p className="font-sans text-sm text-dark-text/60 mt-2">This will mark your order as Cancelled and the admin panel will update immediately.</p>
                </div>
                <button onClick={() => setCancelOpen(false)} className="text-dark-text/40 hover:text-dark-text"><FiX size={20} /></button>
              </div>
              <div className="flex gap-3 justify-end">
                <button onClick={() => setCancelOpen(false)} className="px-5 py-2.5 rounded-full border border-border text-dark-text font-sans text-sm">Keep Order</button>
                <button onClick={confirmCancel} disabled={cancelling} className="px-5 py-2.5 rounded-full bg-red-600 text-white font-sans text-sm disabled:opacity-60">
                  {cancelling ? 'Cancelling...' : 'Yes, Cancel'}
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </PageLayout>
  )
}
