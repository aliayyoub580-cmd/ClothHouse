import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import {
  FiTrash2, FiSearch, FiX, FiCheckCircle, FiXCircle, FiEye, FiRefreshCw,
  FiTruck, FiSave,
} from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const filters = ['All', 'Pending', 'Payment Review', 'Payment Verified', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const orderStatuses = ['Pending', 'Payment Review', 'Confirmed', 'Processing', 'Shipped', 'Delivered', 'Cancelled']
const onlineMethods = ['jazzcash', 'easypaisa', 'bank_transfer']

const statusColor = {
  Pending: 'bg-amber-900/20 text-amber-400',
  'Payment Review': 'bg-blue-500/20 text-blue-400',
  Confirmed: 'bg-green-500/20 text-green-400',
  Processing: 'bg-purple-500/20 text-purple-400',
  Shipped: 'bg-cyan-500/20 text-cyan-400',
  Delivered: 'bg-emerald-500/20 text-emerald-400',
  Cancelled: 'bg-red-500/20 text-red-400',
}

const payStatusColor = {
  Pending: 'bg-amber-900/20 text-amber-400 border border-amber-700/30',
  'Under Review': 'bg-blue-500/20 text-blue-400 border border-blue-500/30',
  Verified: 'bg-green-500/20 text-green-400 border border-green-500/30',
  Rejected: 'bg-red-500/20 text-red-400 border border-red-500/30',
  'Pending Collection': 'bg-orange-500/20 text-orange-400 border border-orange-500/30',
  Collected: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
}

const methodLabel = (method) => ({
  jazzcash: 'JazzCash',
  easypaisa: 'EasyPaisa',
  bank_transfer: 'Bank Transfer',
  cash_on_delivery: 'Cash on Delivery',
}[method] || method || 'Unknown')

const visiblePaymentStatus = (order) =>
  order.payment_method === 'cash_on_delivery' && order.payment_status === 'Pending Collection'
    ? 'COD / Pending Collection'
    : order.payment_status || 'Pending'

export default function AdminOrders() {
  const [orders, setOrders] = useState([])
  const [filterStatus, setFilterStatus] = useState('All')
  const [search, setSearch] = useState('')
  const [selected, setSelected] = useState(null)
  const [trackingId, setTrackingId] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [screenshotModal, setScreenshotModal] = useState(false)

  const loadOrders = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get('/api/orders')
      setOrders(data || [])
      if (selected) {
        const fresh = (data || []).find(o => o.id === selected.id)
        setSelected(fresh || null)
        setTrackingId(fresh?.tracking_id || '')
      }
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load orders')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadOrders()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return orders
      .filter((o) => {
        if (filterStatus === 'All') return true
        if (filterStatus === 'Payment Verified') return o.payment_status === 'Verified'
        return o.status === filterStatus
      })
      .filter((o) => !q ||
        String(o.id || '').toLowerCase().includes(q) ||
        String(o.customer_name || '').toLowerCase().includes(q) ||
        String(o.phone || '').toLowerCase().includes(q)
      )
  }, [filterStatus, orders, search])

  const applyOrder = (updated) => {
    setOrders((os) => os.map((o) => (o.id === updated.id ? updated : o)))
    setSelected(updated)
    setTrackingId(updated.tracking_id || '')
  }

  const patchOrder = async (id, payload, successMessage) => {
    setSaving(true)
    try {
      const { data } = await axios.patch(`/api/orders/${id}/status`, payload)
      applyOrder(data.order)
      toast.success(successMessage)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update order')
    } finally {
      setSaving(false)
    }
  }

  const updateOrderStatus = async (id, status) => {
    await patchOrder(id, { status }, `Order status updated to ${status}`)
  }

  const verifyPayment = async (order) => {
    await patchOrder(order.id, { payment_status: 'Verified' }, 'Payment marked as verified')
  }

  const rejectPayment = async (order) => {
    const reason = window.prompt('Enter payment rejection reason:')
    if (!reason || !reason.trim()) return toast.error('Rejection reason is required')
    await patchOrder(order.id, {
      payment_status: 'Rejected',
      status: 'Payment Review',
      payment_rejection_reason: reason.trim(),
    }, 'Payment rejected')
  }

  const saveTracking = async () => {
    if (!selected) return
    if (trackingId.trim() && trackingId.trim().length < 4) {
      return toast.error('Tracking ID must be at least 4 characters')
    }
    await patchOrder(selected.id, { tracking_id: trackingId.trim() }, 'Tracking ID saved')
  }

  const deleteOrder = async (id) => {
    if (!window.confirm('Delete this order?')) return
    try {
      await axios.delete(`/api/orders/${id}`)
      setOrders((os) => os.filter((o) => o.id !== id))
      setSelected(null)
      toast.success('Order deleted')
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to delete order')
    }
  }

  const selectOrder = (order) => {
    setSelected(order)
    setTrackingId(order.tracking_id || '')
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl text-white">Orders</h1>
          <p className="font-sans text-sm text-gray-500 mt-1">{orders.length} total orders</p>
        </div>
        <button onClick={loadOrders} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2.5 rounded-xl text-sm font-sans transition-all">
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="flex gap-2 flex-wrap mb-5 overflow-x-auto pb-1">
        {filters.map((s) => (
          <button key={s} onClick={() => setFilterStatus(s)} className={`px-4 py-1.5 rounded-full text-xs font-sans whitespace-nowrap transition-all ${filterStatus === s ? 'bg-amber-700 text-white font-semibold' : 'bg-gray-800 text-gray-400 hover:bg-gray-700'}`}>
            {s}
          </button>
        ))}
      </div>

      <div className="relative mb-5">
        <FiSearch className="absolute left-3.5 top-3 text-gray-500" size={15} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search by order ID, customer, or phone..."
          className="w-full max-w-md bg-gray-900 border border-gray-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600 transition-all" />
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
        <div className="xl:col-span-2 bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-800">
                  {['Order ID', 'Customer', 'Total', 'Payment', 'Status', 'Tracking', 'Actions'].map((h) => (
                    <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-800/50">
                {loading ? (
                  <tr><td colSpan="7" className="px-5 py-8 text-center text-sm text-gray-500">Loading orders...</td></tr>
                ) : filtered.length === 0 ? (
                  <tr><td colSpan="7" className="px-5 py-8 text-center text-sm text-gray-500">No orders found.</td></tr>
                ) : filtered.map((order) => (
                  <tr key={order.id} className={`hover:bg-gray-800/30 cursor-pointer transition-colors ${selected?.id === order.id ? 'bg-gray-800/50' : ''}`} onClick={() => selectOrder(order)}>
                    <td className="px-5 py-3">
                      <p className="font-sans text-sm text-amber-400 font-medium">{order.id}</p>
                      <p className="font-sans text-[10px] text-gray-500 mt-0.5">
                        {new Date(order.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                      </p>
                    </td>
                    <td className="px-5 py-3">
                      <p className="font-sans text-sm text-white">{order.customer_name}</p>
                      <p className="font-sans text-xs text-gray-500">{order.phone}</p>
                    </td>
                    <td className="px-5 py-3 font-sans text-sm text-white">PKR {Number(order.total || 0).toLocaleString()}</td>
                    <td className="px-5 py-3 font-sans">
                      <p className="text-xs text-gray-300">{methodLabel(order.payment_method)}</p>
                      <span className={`text-[10px] px-2 py-0.5 rounded-full inline-block mt-1 ${payStatusColor[order.payment_status || 'Pending']}`}>
                        {visiblePaymentStatus(order)}
                      </span>
                    </td>
                    <td className="px-5 py-3">
                      <span className={`text-xs font-sans px-2.5 py-1 rounded-full inline-block ${statusColor[order.status] || 'bg-gray-700 text-gray-300'}`}>{order.status}</span>
                    </td>
                    <td className="px-5 py-3 font-sans text-xs text-gray-400">{order.tracking_id || '-'}</td>
                    <td className="px-5 py-3">
                      <button onClick={(e) => { e.stopPropagation(); deleteOrder(order.id) }} className="p-1.5 text-gray-500 hover:text-red-400 transition-colors">
                        <FiTrash2 size={13} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {selected ? (
          <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-start justify-between mb-4 border-b border-gray-800 pb-3">
              <div>
                <h3 className="font-sans font-semibold text-white">{selected.id}</h3>
                <span className="text-[10px] text-gray-500 block mt-0.5">{new Date(selected.created_at).toLocaleString('en-PK')}</span>
              </div>
              <span className={`text-xs font-sans px-2.5 py-1 rounded-full ${statusColor[selected.status] || 'bg-gray-700 text-gray-300'}`}>{selected.status}</span>
            </div>

            <div className="space-y-3 mb-5 text-sm font-sans">
              <div className="flex justify-between gap-3"><span className="text-gray-500">Customer</span><span className="text-white font-medium text-right">{selected.customer_name}</span></div>
              <div className="flex justify-between gap-3"><span className="text-gray-500">Phone</span><span className="text-white">{selected.phone}</span></div>
              {selected.email && <div className="flex justify-between gap-3"><span className="text-gray-500">Email</span><span className="text-white text-right">{selected.email}</span></div>}
              <div className="flex justify-between gap-3"><span className="text-gray-500">City</span><span className="text-white">{selected.city}</span></div>
              <div><span className="text-gray-500 block mb-0.5">Shipping Address</span><p className="text-white bg-gray-800/40 p-2.5 rounded-lg border border-gray-800 text-xs leading-relaxed">{selected.address}</p></div>
            </div>

            <div className="bg-gray-800/20 border border-gray-800/80 rounded-xl p-3 mb-5">
              <div className="flex justify-between items-center mb-3">
                <span className="text-gray-400 text-xs uppercase tracking-wider font-semibold">Payment</span>
                <span className={`text-xs px-2.5 py-0.5 rounded-full ${payStatusColor[selected.payment_status || 'Pending']}`}>
                  {visiblePaymentStatus(selected)}
                </span>
              </div>
              <p className="text-sm text-white mb-3">{methodLabel(selected.payment_method)} · PKR {Number(selected.total || 0).toLocaleString()}</p>
              {selected.payment_proof_url ? (
                <button className="relative group w-full h-28 bg-gray-950 border border-gray-800 rounded-lg overflow-hidden flex items-center justify-center cursor-pointer mb-3" onClick={() => setScreenshotModal(true)}>
                  <img src={selected.payment_proof_url} alt="Payment proof" className="w-full h-full object-cover opacity-75 group-hover:opacity-95 transition-opacity" />
                  <span className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity"><FiEye className="text-white" size={18} /></span>
                </button>
              ) : onlineMethods.includes(selected.payment_method) ? (
                <p className="text-xs text-red-400 italic mb-3">Payment proof missing.</p>
              ) : (
                <p className="text-xs text-gray-400 italic mb-3">Cash on Delivery - no screenshot required.</p>
              )}
              {selected.payment_status === 'Rejected' && selected.payment_rejection_reason && (
                <p className="text-xs text-red-300 bg-red-500/10 border border-red-500/20 rounded-lg p-2 mb-3">{selected.payment_rejection_reason}</p>
              )}
              <div className="flex gap-2">
                <button onClick={() => verifyPayment(selected)} disabled={saving || selected.payment_status === 'Verified'} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-green-600 hover:bg-green-500 disabled:opacity-50 text-white font-sans text-xs rounded-lg transition-colors font-medium">
                  <FiCheckCircle size={13} /> Verify
                </button>
                <button onClick={() => rejectPayment(selected)} disabled={saving} className="flex-1 flex items-center justify-center gap-1.5 py-2 px-3 bg-red-600 hover:bg-red-500 disabled:opacity-50 text-white font-sans text-xs rounded-lg transition-colors font-medium">
                  <FiXCircle size={13} /> Reject
                </button>
              </div>
            </div>

            <div className="border-t border-gray-800 pt-4 mb-5">
              <p className="font-sans text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold">Items Ordered</p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(selected.items || []).map((item, i) => (
                  <div key={i} className="flex justify-between text-sm font-sans text-gray-300 py-1">
                    <span className="truncate pr-4">{item.product_name || item.name} x {item.quantity || item.qty}</span>
                    <span className="flex-shrink-0">PKR {Number((item.price || 0) * (item.quantity || item.qty || 1)).toLocaleString()}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="border-t border-gray-800 pt-4 space-y-4">
              <div>
                <label className="font-sans text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold block">Update Order Status</label>
                <select value={selected.status} onChange={(e) => updateOrderStatus(selected.id, e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600">
                  {orderStatuses.map((s) => <option key={s}>{s}</option>)}
                </select>
              </div>
              <div>
                <label className="font-sans text-xs text-gray-500 uppercase tracking-widest mb-2 font-semibold flex items-center gap-2"><FiTruck size={13} /> Tracking ID</label>
                <div className="flex gap-2">
                  <input value={trackingId} onChange={(e) => setTrackingId(e.target.value)} placeholder="Enter courier tracking ID" className="flex-1 bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600" />
                  <button onClick={saveTracking} disabled={saving} className="px-3 rounded-xl bg-amber-700 hover:bg-amber-600 disabled:opacity-50 text-white"><FiSave size={15} /></button>
                </div>
              </div>
            </div>
          </motion.div>
        ) : (
          <div className="bg-gray-900 border border-gray-800 rounded-xl flex items-center justify-center h-48">
            <p className="font-sans text-sm text-gray-600">Select an order to view details</p>
          </div>
        )}
      </div>

      <AnimatePresence>
        {screenshotModal && selected?.payment_proof_url && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setScreenshotModal(false)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 p-3 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-3">
                <span className="text-white text-sm font-sans font-semibold">Payment Screenshot: {selected.id}</span>
                <button onClick={() => setScreenshotModal(false)} className="text-gray-400 hover:text-white p-1"><FiX size={18} /></button>
              </div>
              <div className="flex-1 overflow-auto bg-gray-950 rounded-lg flex items-center justify-center">
                <img src={selected.payment_proof_url} alt="Payment proof screenshot" className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
