import React from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { FiTrash2, FiMinus, FiPlus, FiShoppingBag, FiArrowRight } from 'react-icons/fi'
import PageLayout from '../components/layout/PageLayout'
import DeliveryMethodSelector from '../components/checkout/DeliveryMethodSelector'
import { useCart } from '../context/CartContext'
import useDeliveryMethod from '../hooks/useDeliveryMethod'
import { getEstimatedDeliveryRange } from '../config/shipping'

export default function Cart() {
  const { items, removeItem, updateQty, cartTotal, clearCart } = useCart()
  const { selectedId, setSelectedId, selectedMethod } = useDeliveryMethod()
  const total = cartTotal + selectedMethod.price
  const estimatedDelivery = getEstimatedDeliveryRange(selectedMethod)

  if (items.length === 0) {
    return (
      <PageLayout>
        <Helmet><title>Cart – ClothHouse</title></Helmet>
        <div className="min-h-[60vh] flex flex-col items-center justify-center gap-6 py-20">
          <div className="w-24 h-24 bg-blush rounded-full flex items-center justify-center">
            <FiShoppingBag size={38} className="text-brown/50" />
          </div>
          <div className="text-center">
            <h2 className="font-serif text-2xl text-dark-text mb-2">Your cart is empty</h2>
            <p className="font-sans text-sm text-dark-text/50 mb-6">Discover our premium clothing collections.</p>
            <Link to="/collection" className="btn-gold px-8 py-3 text-sm">Shop Now</Link>
          </div>
        </div>
      </PageLayout>
    )
  }

  return (
    <PageLayout>
      <Helmet><title>Cart – ClothHouse</title></Helmet>
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h1 className="font-serif text-3xl text-dark-text">Shopping Cart</h1>
          <button onClick={clearCart} className="text-sm font-sans text-dark-text/50 hover:text-red-400 transition-colors">
            Clear Cart
          </button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Items */}
          <div className="lg:col-span-2 space-y-6">
            <div className="space-y-4">
            <AnimatePresence>
              {items.map((item) => (
                <motion.div
                  key={item.id}
                  layout
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  className="bg-white rounded-2xl p-4 flex gap-4 items-center shadow-card"
                >
                  <Link to={`/product/${item.slug}`} className="flex-shrink-0">
                    <img src={item.image} alt={item.name} className="w-20 h-20 object-contain bg-lavender rounded-xl p-2" />
                  </Link>
                  <div className="flex-1 min-w-0">
                    <Link to={`/product/${item.slug}`}>
                      <h3 className="font-sans font-medium text-dark-text text-sm leading-snug hover:text-brown transition-colors line-clamp-2">{item.name}</h3>
                    </Link>
                    <p className="font-sans text-xs text-brown mt-1">{item.category}</p>
                    <p className="font-sans font-semibold text-dark-text mt-2">
                      PKR {(item.discount_price || item.price).toLocaleString()}
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center border border-border rounded-full">
                      <button
                        onClick={() => updateQty(item.id, item.quantity - 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-lavender rounded-l-full transition-colors"
                      >
                        <FiMinus size={12} />
                      </button>
                      <span className="w-8 text-center font-sans text-sm font-medium">{item.quantity}</span>
                      <button
                        onClick={() => updateQty(item.id, item.quantity + 1)}
                        className="w-7 h-7 flex items-center justify-center hover:bg-lavender rounded-r-full transition-colors"
                      >
                        <FiPlus size={12} />
                      </button>
                    </div>
                    <button
                      onClick={() => removeItem(item.id)}
                      className="w-8 h-8 flex items-center justify-center text-dark-text/30 hover:text-red-400 transition-colors"
                    >
                      <FiTrash2 size={15} />
                    </button>
                  </div>
                  <p className="font-sans font-semibold text-dark-text text-sm w-24 text-right hidden sm:block">
                    PKR {((item.discount_price || item.price) * item.quantity).toLocaleString()}
                  </p>
                </motion.div>
              ))}
            </AnimatePresence>
            </div>
            <DeliveryMethodSelector selectedId={selectedId} onSelect={setSelectedId} />
          </div>

          {/* Summary */}
          <div className="lg:col-span-1">
            <div className="glass-card p-6 sticky top-24">
              <h3 className="font-serif text-xl text-dark-text mb-6">Order Summary</h3>
              <div className="space-y-3 mb-6">
                {items.map(item => (
                  <div key={item.id} className="flex justify-between text-sm font-sans text-dark-text/70">
                    <span className="line-clamp-1 flex-1 pr-2">{item.name} × {item.quantity}</span>
                    <span>PKR {((item.discount_price || item.price) * item.quantity).toLocaleString()}</span>
                  </div>
                ))}
                <div className="border-t border-border pt-3 flex justify-between font-sans font-semibold text-dark-text">
                  <span>Subtotal</span>
                  <span>PKR {cartTotal.toLocaleString()}</span>
                </div>
                <motion.div key={selectedMethod.id} initial={{ opacity: 0.5, y: 3 }} animate={{ opacity: 1, y: 0 }} className="rounded-2xl bg-lavender/45 p-3 space-y-1.5">
                  <div className="flex justify-between gap-3 font-sans text-sm text-dark-text/70">
                    <span>Shipping</span>
                    <span className="font-semibold text-dark-text">PKR {selectedMethod.price.toLocaleString()}</span>
                  </div>
                  <p className="font-sans text-xs font-medium text-brown">{selectedMethod.name}</p>
                  <p className="font-sans text-[11px] text-dark-text/50">{selectedMethod.deliveryLabel}</p>
                </motion.div>
                <div className="flex justify-between gap-3 font-sans text-sm text-dark-text/60">
                  <span>Estimated Delivery</span>
                  <span className="text-right font-medium text-dark-text/75">{estimatedDelivery}</span>
                </div>
                <div className="border-t border-border pt-3 flex justify-between font-sans font-bold text-lg text-dark-text">
                  <span>Total</span>
                  <motion.span key={total} initial={{ opacity: 0.4 }} animate={{ opacity: 1 }} className="text-brown">PKR {total.toLocaleString()}</motion.span>
                </div>
              </div>
              <Link to="/checkout" className="btn-gold w-full flex items-center justify-center gap-2 py-4 text-base">
                Proceed to Checkout <FiArrowRight size={16} />
              </Link>
              <Link to="/collection" className="block text-center mt-3 text-sm font-sans text-dark-text/50 hover:text-brown transition-colors">
                Continue Shopping
              </Link>
            </div>
          </div>
        </div>
      </div>
    </PageLayout>
  )
}



