import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiUpload, FiShield } from 'react-icons/fi'
import toast from 'react-hot-toast'
import PageLayout from '../components/layout/PageLayout'
import DeliveryMethodSelector from '../components/checkout/DeliveryMethodSelector'
import { useCart } from '../context/CartContext'
import { useAuth } from '../context/AuthContext'
import useDeliveryMethod from '../hooks/useDeliveryMethod'
import { getEstimatedDeliveryRange } from '../config/shipping'
import { demoSiteSettings } from '../data/demoData'
import axios from 'axios'

export default function Checkout() {
  const { items, cartTotal, clearCart } = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()
  const [settings, setSettings] = useState(demoSiteSettings)
  const [form, setForm] = useState({
    customer_name: '',
    email: user?.email || '',
    phone: '',
    address: '',
    city: '',
    payment_method: 'cash_on_delivery',
    order_notes: '',
  })
  const [proofFile, setProofFile] = useState(null)
  const [loading, setLoading] = useState(false)
  const { selectedId, setSelectedId, selectedMethod } = useDeliveryMethod()

  React.useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await axios.get('/api/settings')
        if (data && Object.keys(data).length > 0) setSettings(prev => ({ ...prev, ...data }))
      } catch (err) { console.error(err) }
    }
    loadSettings()
  }, [])

  React.useEffect(() => {
    if (user?.email) setForm(prev => ({ ...prev, email: prev.email || user.email }))
  }, [user?.email])

  React.useEffect(() => {
    if (items.length === 0) navigate('/cart', { replace: true })
  }, [items.length, navigate])

  const needsProof = ['jazzcash', 'easypaisa', 'bank_transfer'].includes(form.payment_method)
  const shippingCost = selectedMethod.price
  const total = cartTotal + shippingCost
  const estimatedDelivery = getEstimatedDeliveryRange(selectedMethod)

  const handleChange = (e) => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (items.length === 0) return toast.error('Your cart is empty!')
    if (needsProof && !proofFile) return toast.error('Please upload your payment screenshot.')

    setLoading(true)
    try {
      const formData = new FormData()
      Object.entries({ ...form, email: form.email || user?.email || '' }).forEach(([k, v]) => formData.append(k, v))
      if (user?.id) formData.append('user_id', user.id)
      formData.append('items', JSON.stringify(items.map(i => ({
        product_id: i.id,
        product_name: i.name,
        quantity: i.quantity,
        price: i.discount_price || i.price,
        selected_size: i.selectedSize || '',
        selected_color: i.selectedColor || '',
      }))))
      formData.append('subtotal', cartTotal)
      formData.append('shipping', shippingCost)
      formData.append('shipping_method', selectedMethod.id)
      formData.append('total', total)
      if (proofFile) formData.append('payment_proof', proofFile)

      // Let the browser set Content-Type, including the required multipart boundary.
      const { data } = await axios.post('/api/orders', formData)

      clearCart()
      navigate('/order-success', { state: { order: data.order } })
    } catch (err) {
      console.error('Checkout order submission failed:', err)
      toast.error(err.response?.data?.message || 'Unable to place order. Please try again.')
    } finally {
      setLoading(false)
    }
  }

  const paymentMethods = [
    { value: 'jazzcash', label: 'JazzCash', number: settings.jazzcash_number, color: 'text-red-500' },
    { value: 'easypaisa', label: 'Easypaisa', number: settings.easypaisa_number, color: 'text-green-600' },
    { value: 'bank_transfer', label: 'Bank Transfer', number: '0123-456789-01 (ClothHouse)', color: 'text-blue-600' },
    { value: 'cash_on_delivery', label: 'Cash on Delivery', color: 'text-dark-text' },
  ]

  if (items.length === 0) return null

  return (
    <PageLayout>
      <Helmet><title>Checkout – ClothHouse</title></Helmet>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <h1 className="font-serif text-3xl text-dark-text mb-8">Checkout</h1>

        <form onSubmit={handleSubmit}>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Left – form */}
            <div className="lg:col-span-2 space-y-6">

              {/* Customer info */}
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-serif text-xl text-dark-text mb-5">Delivery Information</h2>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label htmlFor="customer_name" className="block font-sans text-sm text-dark-text/65 mb-1.5">Full Name *</label>
                    <input id="customer_name" name="customer_name" value={form.customer_name} onChange={handleChange} required className="luxury-input" placeholder="Your full name" />
                  </div>
                  <div>
                    <label htmlFor="phone" className="block font-sans text-sm text-dark-text/65 mb-1.5">Phone Number *</label>
                    <input id="phone" name="phone" value={form.phone} onChange={handleChange} required type="tel" className="luxury-input" placeholder="03XX-XXXXXXX" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="email" className="block font-sans text-sm text-dark-text/65 mb-1.5">Email {user?.email ? '' : '(Optional)'}</label>
                    <input id="email" name="email" value={form.email} onChange={handleChange} type="email" className="luxury-input" placeholder="you@example.com" />
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="address" className="block font-sans text-sm text-dark-text/65 mb-1.5">Full Address *</label>
                    <input id="address" name="address" value={form.address} onChange={handleChange} required className="luxury-input" placeholder="House #, Street, Area" />
                  </div>
                  <div>
                    <label htmlFor="city" className="block font-sans text-sm text-dark-text/65 mb-1.5">City *</label>
                    <input id="city" name="city" value={form.city} onChange={handleChange} required className="luxury-input" placeholder="Karachi, Lahore…" />
                  </div>
                </div>
              </div>

              {/* Delivery method */}
              <DeliveryMethodSelector selectedId={selectedId} onSelect={setSelectedId} />

              {/* Payment */}
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-serif text-xl text-dark-text mb-5">Payment Method</h2>
                <div className="space-y-3">
                  {paymentMethods.map(pm => (
                    <label
                      key={pm.value}
                      className={`flex items-start gap-4 p-4 rounded-xl border-2 cursor-pointer transition-all ${
                        form.payment_method === pm.value ? 'border-brown bg-blush/30' : 'border-border hover:border-brown/40'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment_method"
                        value={pm.value}
                        checked={form.payment_method === pm.value}
                        onChange={handleChange}
                        className="mt-0.5 accent-brown"
                      />
                      <div>
                        <p className={`font-sans font-medium text-sm ${pm.color}`}>{pm.label}</p>
                        {pm.number && <p className="font-sans text-xs text-dark-text/45 mt-0.5">Account: {pm.number}</p>}
                        {pm.value === 'cash_on_delivery' && <p className="font-sans text-xs text-dark-text/45 mt-0.5">Pay when your order arrives.</p>}
                      </div>
                    </label>
                  ))}
                </div>

                {needsProof && (
                  <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} className="mt-5 overflow-hidden">
                    <label className="block font-sans text-sm text-dark-text/65 mb-2">Payment Screenshot *</label>
                    <label className="flex flex-col items-center justify-center gap-3 border-2 border-dashed border-border rounded-xl p-8 cursor-pointer hover:border-brown transition-colors bg-cream/40">
                      <FiUpload size={22} className="text-brown" />
                      <span className="font-sans text-sm text-dark-text/55 text-center">
                        {proofFile ? proofFile.name : 'Click to upload your payment screenshot'}
                      </span>
                      <input type="file" accept="image/*" className="hidden" onChange={e => setProofFile(e.target.files[0])} />
                    </label>
                  </motion.div>
                )}
              </div>

              {/* Order notes */}
              <div className="bg-white rounded-2xl p-6 shadow-card">
                <h2 className="font-serif text-xl text-dark-text mb-4">Order Notes (Optional)</h2>
                <label htmlFor="order_notes" className="sr-only">Order notes</label>
                <textarea id="order_notes" name="order_notes" value={form.order_notes} onChange={handleChange} rows={3} placeholder="Special instructions, size preferences, or anything else…" className="luxury-input resize-none" />
              </div>
            </div>

            {/* Right – order summary */}
            <div className="lg:col-span-1">
              <div className="bg-ivory border border-border/60 rounded-[22px] shadow-luxury p-5 sm:p-6 sticky top-24 z-20">
                <h3 className="font-serif text-xl text-dark-text mb-5">Order Summary</h3>

                <div className="space-y-3 mb-5 max-h-56 overflow-y-auto pr-1">
                  {items.map(item => (
                    <div key={`${item.id}-${item.selectedSize}-${item.selectedColor}`} className="flex gap-3">
                      <img src={item.image} alt={item.name} className="w-12 h-14 object-cover bg-blush rounded-lg flex-shrink-0" onError={e => { e.target.src = '/Hero img.png' }} />
                      <div className="flex-1 min-w-0">
                        <p className="font-sans text-xs text-dark-text font-medium line-clamp-2 leading-snug">{item.name}</p>
                        {item.selectedSize && <p className="font-sans text-[10px] text-brown mt-0.5">Size: {item.selectedSize}</p>}
                        {item.selectedColor && <p className="font-sans text-[10px] text-dark-text/40">Color: {item.selectedColor}</p>}
                        <p className="font-sans text-[10px] text-dark-text/40 mt-0.5">Qty: {item.quantity}</p>
                      </div>
                      <p className="font-sans text-xs font-semibold text-dark-text whitespace-nowrap">
                        PKR {((item.discount_price || item.price) * item.quantity).toLocaleString()}
                      </p>
                    </div>
                  ))}
                </div>

                <div className="border-t border-border pt-4 space-y-2 mb-5">
                  <div className="flex justify-between text-sm font-sans text-dark-text/65">
                    <span>Subtotal</span><span>PKR {cartTotal.toLocaleString()}</span>
                  </div>
                  <motion.div key={selectedMethod.id} initial={{ opacity: 0.5, y: 3 }} animate={{ opacity: 1, y: 0 }} className="rounded-xl bg-blush/40 p-3 space-y-1">
                    <div className="flex justify-between gap-2 text-sm font-sans text-dark-text/65">
                      <span>Shipping</span>
                      <span className="font-semibold text-dark-text">PKR {shippingCost.toLocaleString()}</span>
                    </div>
                    <p className="font-sans text-xs font-medium text-brown">{selectedMethod.name}</p>
                    <p className="font-sans text-[11px] text-dark-text/45">{selectedMethod.deliveryLabel}</p>
                  </motion.div>
                  <div className="flex justify-between text-sm font-sans text-dark-text/55">
                    <span>Est. Delivery</span>
                    <span className="text-right font-medium text-dark-text/70">{estimatedDelivery}</span>
                  </div>
                  <div className="flex justify-between font-sans font-bold text-lg text-dark-text pt-2 border-t border-border">
                    <span>Total</span>
                    <motion.span key={total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="text-brown">
                      PKR {total.toLocaleString()}
                    </motion.span>
                  </div>
                </div>

                <button type="submit" disabled={loading} className="btn-gold w-full py-4 text-sm disabled:opacity-60">
                  {loading ? 'Placing Order…' : 'Place Order'}
                </button>
                <div className="flex items-center justify-center gap-1.5 mt-3 text-xs font-sans text-dark-text/35">
                  <FiShield size={11} /> Secure & Encrypted Checkout
                </div>
              </div>
            </div>
          </div>
        </form>
      </div>
    </PageLayout>
  )
}
