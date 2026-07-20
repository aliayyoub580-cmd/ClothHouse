import React from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiCheck, FiLock, FiMail, FiPackage, FiTruck } from 'react-icons/fi'
import { DELIVERY_METHODS } from '../../config/shipping'

const icons = { truck: FiTruck, package: FiPackage, mail: FiMail }

export default function DeliveryMethodSelector({ selectedId, onSelect, compact = false }) {
  return (
    <section className={`bg-ivory border border-border rounded-[24px] shadow-card ${compact ? 'p-4' : 'p-5 sm:p-6'}`}>
      <div className="flex items-center justify-between gap-4 mb-5">
        <div>
          <p className="text-[11px] uppercase tracking-[0.2em] text-brown/60 font-sans mb-1">Secure delivery</p>
          <h2 className="font-serif text-xl text-dark-text">Choose your courier</h2>
        </div>
        <div className="w-10 h-10 rounded-full bg-blush flex items-center justify-center text-brown" aria-hidden="true">
          <FiLock size={17} />
        </div>
      </div>

      <div className="space-y-3" role="radiogroup" aria-label="Delivery method">
        {DELIVERY_METHODS.map(method => {
          const selected = method.id === selectedId
          const Icon = icons[method.icon]
          return (
            <motion.button
              type="button"
              key={method.id}
              role="radio"
              aria-checked={selected}
              onClick={() => onSelect(method.id)}
              whileHover={{ y: -2 }}
              whileTap={{ scale: 0.995 }}
              transition={{ duration: 0.25 }}
              className={`relative w-full text-left rounded-[20px] border-2 p-4 sm:p-5 transition-colors duration-300 focus:outline-none focus-visible:ring-2 focus-visible:ring-brown/40 ${
                selected
                  ? 'border-brown bg-blush/50 shadow-luxury'
                  : 'border-border bg-white hover:border-brown/35 hover:shadow-card'
              }`}
            >
              <div className="flex items-center gap-3 sm:gap-4">
                <div className={`w-11 h-11 rounded-2xl flex items-center justify-center flex-shrink-0 transition-colors duration-300 ${selected ? 'bg-brown text-cream' : 'bg-cream-dark text-brown'}`}>
                  <AnimatePresence mode="wait">
                    <motion.span
                      key={selected ? `selected-${method.id}` : method.id}
                      initial={selected ? { x: -7, opacity: 0 } : false}
                      animate={{ x: 0, opacity: 1 }}
                      transition={{ duration: 0.28 }}
                    >
                      <Icon size={20} />
                    </motion.span>
                  </AnimatePresence>
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2 mb-0.5">
                    <span className="font-sans font-semibold text-sm text-dark-text">{method.name}</span>
                    <span className="rounded-full bg-cream border border-gold/25 px-2 py-0.5 font-sans text-[9px] uppercase tracking-wider text-brown">{method.badge}</span>
                  </div>
                  <p className="font-sans text-xs text-dark-text/50">{method.deliveryLabel}</p>
                  <p className="font-sans text-[11px] text-emerald-600 mt-1 flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full" /> Available
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className="font-sans font-semibold text-sm text-dark-text">PKR {method.price.toLocaleString()}</p>
                  <div className={`ml-auto mt-2 w-5 h-5 rounded-full border flex items-center justify-center transition-all duration-300 ${selected ? 'bg-brown border-brown text-cream' : 'border-dark-text/20 text-transparent'}`}>
                    <FiCheck size={12} />
                  </div>
                </div>
              </div>
            </motion.button>
          )
        })}
      </div>
    </section>
  )
}
