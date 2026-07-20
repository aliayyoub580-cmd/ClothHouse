import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiMinus } from 'react-icons/fi'
import axios from 'axios'
import SectionTitle from '../ui/SectionTitle'
import { demoFAQs } from '../../data/demoData'

export default function FAQPreview() {
  const [faqs, setFaqs] = useState([])
  const [open, setOpen] = useState(null)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/faqs')
        const list = (data || []).filter(f => f.active !== false)
        setFaqs(list.length > 0 ? list.slice(0, 4) : demoFAQs.slice(0, 4))
      } catch {
        setFaqs(demoFAQs.slice(0, 4))
      }
    }
    load()
  }, [])

  if (faqs.length === 0) return null

  return (
    <section className="py-16 bg-blush/20" aria-labelledby="faq-heading">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Questions"
          title="Frequently Asked"
          subtitle="Everything you need to know about ClothHouse clothing and your shopping experience."
          id="faq-heading"
        />

        <div className="space-y-3 mb-10">
          {faqs.map((faq, i) => (
            <motion.div
              key={faq.id}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08, duration: 0.4 }}
              className="border border-border rounded-xl overflow-hidden bg-white"
            >
              <button
                onClick={() => setOpen(open === faq.id ? null : faq.id)}
                aria-expanded={open === faq.id}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-cream/60 transition-colors"
              >
                <span className="font-sans font-medium text-dark-text text-sm pr-4 leading-snug">
                  {faq.question}
                </span>
                <span className="flex-shrink-0 w-6 h-6 bg-blush rounded-full flex items-center justify-center text-brown">
                  {open === faq.id ? <FiMinus size={12} /> : <FiPlus size={12} />}
                </span>
              </button>
              <AnimatePresence>
                {open === faq.id && (
                  <motion.div
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.22 }}
                    className="overflow-hidden"
                  >
                    <div className="px-5 pb-5 pt-1 border-t border-border">
                      <p className="font-sans text-sm text-dark-text/65 leading-relaxed">{faq.answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/faqs" className="btn-outline-gold text-sm px-10 py-3.5">
            View All FAQs
          </Link>
        </div>
      </div>
    </section>
  )
}
