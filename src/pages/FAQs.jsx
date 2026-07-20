import React, { useEffect, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiMinus } from 'react-icons/fi'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'
import { demoFAQs } from '../data/demoData'

export default function FAQs() {
  const [faqs, setFaqs] = useState(demoFAQs)
  const [open, setOpen] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/faqs')
        if (data && data.length > 0) setFaqs(data.filter(f => f.active !== false))
      } catch { /* use demo */ } finally { setLoading(false) }
    }
    load()
  }, [])

  return (
    <PageLayout>
      <Helmet>
        <title>FAQs – ClothHouse | Pakistani Women's Clothing</title>
        <meta name="description" content="Frequently asked questions about ClothHouse clothing, stitching services, delivery, payments, and returns." />
        <script type="application/ld+json">{JSON.stringify({
          '@context': 'https://schema.org',
          '@type': 'FAQPage',
          mainEntity: faqs.map(faq => ({
            '@type': 'Question',
            name: faq.question,
            acceptedAnswer: { '@type': 'Answer', text: faq.answer },
          })),
        })}</script>
      </Helmet>

      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-14 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle mb-2">Help Center</p>
          <h1 className="section-title mb-3">Frequently Asked Questions</h1>
          <div className="gold-divider" />
        </motion.div>
      </div>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="space-y-3">
          {loading ? (
            <div className="text-center py-10 text-sm text-dark-text/40">Loading…</div>
          ) : faqs.map((faq, i) => (
            <motion.div
              key={faq.id || i}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.06 }}
              className="border border-border rounded-xl overflow-hidden bg-white shadow-sm"
            >
              <button
                onClick={() => setOpen(open === faq.id ? null : faq.id)}
                aria-expanded={open === faq.id}
                className="w-full flex items-center justify-between p-5 text-left hover:bg-cream/60 transition-colors"
              >
                <span className="font-sans font-medium text-dark-text text-sm pr-4 leading-snug">{faq.question}</span>
                <span className="flex-shrink-0 w-7 h-7 bg-blush rounded-full flex items-center justify-center text-brown">
                  {open === faq.id ? <FiMinus size={13} /> : <FiPlus size={13} />}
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
                    <div className="px-5 pb-5 pt-1 border-t border-border/50">
                      <p className="font-sans text-sm text-dark-text/65 leading-relaxed pt-3">{faq.answer}</p>
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>

        {/* WhatsApp CTA */}
        <div className="mt-12 text-center glass-card p-8">
          <h3 className="font-serif text-2xl text-dark-text mb-2">Still have questions?</h3>
          <p className="font-sans text-sm text-dark-text/55 mb-5">Our team is happy to help with sizing, stitching, or anything else.</p>
          <a
            href="https://wa.me/923001234567"
            target="_blank"
            rel="noreferrer"
            className="btn-gold px-8 py-3 text-sm inline-block"
          >
            Chat on WhatsApp
          </a>
        </div>
      </div>
    </PageLayout>
  )
}
