import React, { useMemo, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiCheckCircle, FiCopy } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import toast from 'react-hot-toast'
import PageLayout from '../components/layout/PageLayout'
import { demoSiteSettings } from '../data/demoData'

const statusColors = {
  Pending: 'bg-blush text-brown',
  'Payment Review': 'bg-blue-100 text-blue-700',
  Confirmed: 'bg-green-100 text-green-700',
  Processing: 'bg-purple-100 text-purple-700',
  Shipped: 'bg-cyan-100 text-cyan-700',
  Delivered: 'bg-emerald-100 text-emerald-700',
  Cancelled: 'bg-red-100 text-red-700',
}

const paymentColors = {
  Pending: 'bg-blush text-brown',
  'Under Review': 'bg-blue-100 text-blue-700',
  Verified: 'bg-green-100 text-green-700',
  Rejected: 'bg-red-100 text-red-700',
  'Pending Collection': 'bg-orange-100 text-orange-700',
  Collected: 'bg-emerald-100 text-emerald-700',
}

const paymentLabels = {
  jazzcash: 'JazzCash',
  easypaisa: 'Easypaisa',
  bank_transfer: 'Bank Transfer',
  cash_on_delivery: 'Cash on Delivery',
}

const timelineSteps = ['Order Placed', 'Payment Review', 'Payment Verified', 'Confirmed', 'Shipped', 'Delivered']

function formatCurrency(value) {
  const amount = Number(value)
  if (!Number.isFinite(amount)) return 'Not available'
  return `PKR ${amount.toLocaleString('en-PK', { maximumFractionDigits: 0 })}`
}

function getTimelineIndex(order) {
  if (order.status === 'Cancelled') return 0
  if (order.status === 'Delivered') return 5
  if (order.status === 'Shipped') return 4
  if (['Confirmed', 'Processing'].includes(order.status)) return 3
  if (['Verified', 'Collected'].includes(order.payment_status)) return 2
  if (order.status === 'Payment Review' || ['Under Review', 'Rejected'].includes(order.payment_status)) return 1
  return 0
}

export default function OrderSuccess() {
  const { state } = useLocation()
  const order = state?.order || { id: 'CH-DEMO123', status: 'Pending' }
  const [copied, setCopied] = useState(false)

  const whatsappNumber = demoSiteSettings.whatsapp.replace(/\D/g, '')
  const whatsappMessage = encodeURIComponent(
    `Hi ClothHouse, I just placed order ${order.id}. Please help me with this order.`
  )
  const currentTimelineIndex = useMemo(() => getTimelineIndex(order), [order])

  const copyOrderId = async () => {
    try {
      await navigator.clipboard.writeText(order.id)
      setCopied(true)
      toast.success('Order ID copied!')
      setTimeout(() => setCopied(false), 1800)
    } catch {
      toast.error('Unable to copy Order ID')
    }
  }

  const summaryRows = [
    ['Order Status', order.status || 'Pending', statusColors[order.status] || 'bg-blush text-brown'],
    [
      'Payment Status',
      order.payment_status === 'Under Review' ? 'Payment Under Review' : order.payment_status || 'Pending',
      paymentColors[order.payment_status] || 'bg-blush text-brown',
    ],
    ['Delivery Time', '3–7 Business Days'],
    ['Payment Method', paymentLabels[order.payment_method] || 'Not provided'],
    ['Total Amount', formatCurrency(order.total)],
  ]

  return (
    <PageLayout>
      <Helmet><title>Order Confirmed — ClothHouse</title></Helmet>
      <main className="min-h-[calc(100vh-120px)] bg-gradient-to-br from-blush/50 via-ivory to-cream px-4 py-10 sm:py-14">
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.45 }}
          className="mx-auto w-full max-w-[640px]"
        >
          <div className="relative overflow-hidden rounded-[28px] border border-border/60 bg-white/95 p-6 text-center shadow-luxury backdrop-blur-sm sm:p-8">
            {/* Decorative blobs */}
            <div className="absolute left-1/2 top-0 h-40 w-40 -translate-x-1/2 -translate-y-1/2 rounded-full bg-gold/10 blur-3xl pointer-events-none" />

            {/* Check icon */}
            <motion.div
              initial={{ scale: 0.7, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              transition={{ delay: 0.12, type: 'spring', stiffness: 200 }}
              className="relative mx-auto mb-5 flex h-20 w-20 items-center justify-center rounded-full bg-green-50 shadow-[0_12px_30px_rgba(34,197,94,0.18)]"
            >
              <FiCheckCircle size={42} className="text-green-500" />
            </motion.div>

            <h1 className="font-serif text-2xl leading-tight text-dark-text sm:text-3xl">
              Thank you for shopping with ClothHouse!
            </h1>
            <p className="mx-auto mt-3 max-w-md font-sans text-sm leading-7 text-dark-text/60">
              Your order has been received successfully. We'll review your payment and confirm your order shortly.
            </p>

            {/* Order card */}
            <div className="mt-6 rounded-2xl border border-border bg-ivory/80 p-5 text-left sm:p-6">
              <div className="flex flex-col gap-3 border-b border-border pb-4 sm:flex-row sm:items-center sm:justify-between">
                <span className="font-sans text-sm text-dark-text/55">Order ID</span>
                <div className="flex items-center justify-between gap-3 sm:justify-end">
                  <span className="break-all font-sans text-base font-semibold text-dark-text">{order.id}</span>
                  <button
                    type="button"
                    onClick={copyOrderId}
                    className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-brown/20 bg-blush px-3 py-1.5 font-sans text-xs font-semibold text-brown transition hover:bg-brown hover:text-cream"
                  >
                    <FiCopy size={12} />
                    {copied ? 'Copied!' : 'Copy'}
                  </button>
                </div>
              </div>

              <div className="mt-4 space-y-3">
                {summaryRows.map(([label, value, badgeClass]) => (
                  <div key={label} className="flex items-center justify-between gap-4">
                    <span className="font-sans text-sm text-dark-text/55">{label}</span>
                    {badgeClass ? (
                      <span className={`rounded-full px-3 py-1 text-right font-sans text-xs font-semibold ${badgeClass}`}>{value}</span>
                    ) : (
                      <span className="text-right font-sans text-sm font-semibold text-dark-text">{value}</span>
                    )}
                  </div>
                ))}
              </div>

              {order.payment_status === 'Rejected' && order.payment_rejection_reason && (
                <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-3">
                  <p className="font-sans text-xs font-semibold uppercase tracking-wider text-red-500 mb-1">Payment Rejection Reason</p>
                  <p className="font-sans text-sm text-red-700">{order.payment_rejection_reason}</p>
                </div>
              )}
            </div>

            <p className="mt-4 rounded-xl border border-border bg-blush/30 px-4 py-3 font-sans text-xs leading-6 text-dark-text/60">
              Please save your Order ID. You can use it to track your order at any time without logging in.
            </p>

            {/* Order Timeline */}
            <div className="mt-6 text-left">
              <h2 className="font-serif text-lg text-dark-text mb-4">Order Timeline</h2>
              <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
                {timelineSteps.map((step, index) => {
                  const isActive = index <= currentTimelineIndex
                  return (
                    <div
                      key={step}
                      className={`rounded-xl border p-2.5 transition ${
                        isActive
                          ? 'border-brown/20 bg-blush/50'
                          : 'border-border bg-white/60'
                      }`}
                    >
                      <div className={`mb-1.5 h-1.5 w-1.5 rounded-full ${isActive ? 'bg-brown' : 'bg-dark-text/20'}`} />
                      <p className={`font-sans text-[10px] font-semibold leading-tight ${isActive ? 'text-brown' : 'text-dark-text/35'}`}>
                        {step}
                      </p>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Action buttons */}
            <div className="mt-6 grid gap-3 sm:grid-cols-2">
              <Link
                to={`/track-order?order_id=${encodeURIComponent(order.id)}`}
                className="btn-primary py-3.5 text-center text-sm"
              >
                Track Your Order
              </Link>
              <button type="button" onClick={copyOrderId} className="btn-secondary py-3.5 text-sm">
                Copy Order ID
              </button>
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                className="sm:col-span-2 inline-flex items-center justify-center gap-2 rounded-full bg-green-500 px-6 py-3.5 font-sans text-sm font-semibold text-white transition hover:bg-green-600"
              >
                <FaWhatsapp size={17} />
                WhatsApp Support
              </a>
              <Link to="/collection" className="btn-secondary py-3.5 text-center text-sm sm:col-span-2">
                Continue Shopping
              </Link>
            </div>
          </div>
        </motion.section>
      </main>
    </PageLayout>
  )
}
