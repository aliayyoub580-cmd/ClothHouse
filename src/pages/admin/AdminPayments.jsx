import React, { useEffect, useMemo, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiEye, FiSearch, FiX, FiCheckCircle, FiXCircle, FiRefreshCw } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const onlineMethods = ['jazzcash', 'easypaisa', 'bank_transfer']

const payStatusColor = {
  Pending: 'bg-plum/20 text-plum-light border border-plum/30',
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

const visiblePaymentStatus = (payment) =>
  payment.payment_method === 'cash_on_delivery' && payment.payment_status === 'Pending Collection'
    ? 'COD / Pending Collection'
    : payment.payment_status || 'Pending'

export default function AdminPayments() {
  const [payments, setPayments] = useState([])
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState('All')
  const [loading, setLoading] = useState(true)
  const [selectedProof, setSelectedProof] = useState(null)

  const loadPayments = async () => {
    setLoading(true)
    try {
      const { data } = await axios.get('/api/orders/payments')
      setPayments(data || [])
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to load payments')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadPayments()
  }, [])

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase()
    return payments
      .filter((p) => filter === 'All' || p.payment_status === filter)
      .filter((p) => !q ||
        String(p.id || '').toLowerCase().includes(q) ||
        String(p.customer_name || '').toLowerCase().includes(q) ||
        String(p.phone || '').toLowerCase().includes(q)
      )
  }, [filter, payments, search])

  const updatePayment = async (payment, payment_status) => {
    const payload = { payment_status }
    if (payment_status === 'Rejected') {
      const reason = window.prompt('Enter payment rejection reason:')
      if (!reason || !reason.trim()) return toast.error('Rejection reason is required')
      payload.payment_rejection_reason = reason.trim()
      payload.status = 'Payment Review'
    }

    try {
      const { data } = await axios.patch(`/api/orders/${payment.id}/status`, payload)
      setPayments((ps) => ps.map((p) => (p.id === payment.id ? {
        ...p,
        payment_status: data.order.payment_status,
        payment_rejection_reason: data.order.payment_rejection_reason,
        status: data.order.status,
      } : p)))
      toast.success(`Payment marked as ${payment_status}`)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to update payment')
    }
  }

  return (
    <div>
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-6">
        <div>
          <h1 className="font-serif text-3xl text-white">Payments</h1>
          <p className="font-sans text-sm text-gray-500 mt-1">{payments.length} payment records</p>
        </div>
        <button onClick={loadPayments} className="flex items-center gap-2 bg-gray-800 hover:bg-gray-700 text-gray-200 px-4 py-2.5 rounded-xl text-sm font-sans transition-all">
          <FiRefreshCw size={14} /> Refresh
        </button>
      </div>

      <div className="flex flex-col lg:flex-row gap-3 lg:items-center justify-between mb-5">
        <div className="relative">
          <FiSearch className="absolute left-3.5 top-3 text-gray-500" size={15} />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search order, customer, phone..."
            className="w-full lg:w-96 bg-gray-900 border border-gray-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-plum transition-all" />
        </div>
        <select value={filter} onChange={(e) => setFilter(e.target.value)} className="bg-gray-900 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-plum">
          {['All', 'Under Review', 'Verified', 'Rejected', 'Pending Collection', 'Collected', 'Pending'].map((s) => <option key={s}>{s}</option>)}
        </select>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {['Order ID', 'Customer', 'Method', 'Amount', 'Proof', 'Payment Status', 'Date', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr><td colSpan="8" className="px-5 py-8 text-center text-sm text-gray-500">Loading payments...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="8" className="px-5 py-8 text-center text-sm text-gray-500">No payment records found.</td></tr>
              ) : filtered.map((payment) => (
                <tr key={payment.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-3 font-sans text-sm text-plum-light font-medium">{payment.id}</td>
                  <td className="px-5 py-3">
                    <p className="font-sans text-sm text-white">{payment.customer_name}</p>
                    <p className="font-sans text-xs text-gray-500">{payment.phone}</p>
                  </td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">{methodLabel(payment.payment_method)}</td>
                  <td className="px-5 py-3 font-sans text-sm text-white">PKR {Number(payment.total || 0).toLocaleString()}</td>
                  <td className="px-5 py-3">
                    {payment.payment_proof_url ? (
                      <button onClick={() => setSelectedProof(payment)} className="relative w-16 h-12 rounded-lg overflow-hidden border border-gray-700 group">
                        <img src={payment.payment_proof_url} alt="Payment proof" className="w-full h-full object-cover opacity-80 group-hover:opacity-100" />
                        <span className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 flex items-center justify-center"><FiEye className="text-white" size={14} /></span>
                      </button>
                    ) : onlineMethods.includes(payment.payment_method) ? (
                      <span className="text-xs text-red-400">Missing</span>
                    ) : (
                      <span className="text-xs text-gray-500">COD</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs px-2.5 py-1 rounded-full ${payStatusColor[payment.payment_status || 'Pending']}`}>
                      {visiblePaymentStatus(payment)}
                    </span>
                    {payment.payment_status === 'Rejected' && payment.payment_rejection_reason && (
                      <p className="text-[10px] text-red-300 mt-1 max-w-[180px] truncate">{payment.payment_rejection_reason}</p>
                    )}
                  </td>
                  <td className="px-5 py-3 font-sans text-xs text-gray-500">{new Date(payment.created_at).toLocaleDateString('en-PK')}</td>
                  <td className="px-5 py-3">
                    {onlineMethods.includes(payment.payment_method) ? (
                      <div className="flex gap-2">
                        <button onClick={() => updatePayment(payment, 'Verified')} className="p-1.5 text-gray-400 hover:text-green-400" title="Verify payment"><FiCheckCircle size={15} /></button>
                        <button onClick={() => updatePayment(payment, 'Rejected')} className="p-1.5 text-gray-400 hover:text-red-400" title="Reject payment"><FiXCircle size={15} /></button>
                      </div>
                    ) : (
                      <button onClick={() => updatePayment(payment, 'Collected')} className="text-xs text-emerald-400 hover:text-emerald-300">Mark Collected</button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {selectedProof && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm" onClick={() => setSelectedProof(null)}>
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 p-3 rounded-2xl max-w-xl w-full max-h-[90vh] overflow-hidden flex flex-col" onClick={(e) => e.stopPropagation()}>
              <div className="flex justify-between items-center mb-3">
                <span className="text-white text-sm font-sans font-semibold">Payment Screenshot: {selectedProof.id}</span>
                <button onClick={() => setSelectedProof(null)} className="text-gray-400 hover:text-white p-1"><FiX size={18} /></button>
              </div>
              <div className="flex-1 overflow-auto bg-gray-950 rounded-lg flex items-center justify-center">
                <img src={selectedProof.payment_proof_url} alt="Payment proof screenshot" className="max-w-full max-h-[70vh] object-contain rounded-lg shadow-2xl" />
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
