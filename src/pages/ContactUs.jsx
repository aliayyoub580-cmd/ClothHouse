import React, { useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiMail, FiSend } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import toast from 'react-hot-toast'
import PageLayout from '../components/layout/PageLayout'
import { demoSiteSettings } from '../data/demoData'

export default function ContactUs() {
  const [form, setForm] = useState({ name: '', email: '', subject: '', message: '' })
  const [loading, setLoading] = useState(false)
  const s = demoSiteSettings

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    await new Promise(r => setTimeout(r, 1000))
    toast.success('Message sent! We\'ll get back to you soon.')
    setForm({ name: '', email: '', subject: '', message: '' })
    setLoading(false)
  }

  return (
    <PageLayout>
      <Helmet><title>Contact Us – ClothHouse</title></Helmet>
      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-14 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle mb-2">Get In Touch</p>
          <h1 className="section-title">Contact Us</h1>
          <div className="gold-divider mt-4" />
        </motion.div>
      </div>
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          <div>
            <h2 className="font-serif text-2xl text-dark-text mb-5">We'd Love to Hear From You</h2>
            <p className="font-sans text-sm text-dark-text/60 leading-relaxed mb-8">Have questions about sizing, your order, or our collections? We're here to help. Reach out to us anytime.</p>
            <div className="space-y-5">
              <a href={`mailto:${s.email}`} className="flex items-center gap-4 p-4 glass-card hover:shadow-luxury transition-shadow">
                <div className="w-10 h-10 bg-brown/10 rounded-full flex items-center justify-center"><FiMail className="text-brown" /></div>
                <div><p className="font-sans text-xs text-dark-text/50">Email Us</p><p className="font-sans text-sm text-dark-text font-medium">{s.email}</p></div>
              </a>
              <a href={`https://wa.me/${s.whatsapp.replace(/\D/g,'')}`} target="_blank" rel="noreferrer" className="flex items-center gap-4 p-4 glass-card hover:shadow-luxury transition-shadow">
                <div className="w-10 h-10 bg-green-100 rounded-full flex items-center justify-center"><FaWhatsapp className="text-green-500" /></div>
                <div><p className="font-sans text-xs text-dark-text/50">WhatsApp</p><p className="font-sans text-sm text-dark-text font-medium">{s.whatsapp}</p></div>
              </a>
            </div>
          </div>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div><label className="block font-sans text-sm text-dark-text/70 mb-1.5">Name *</label><input name="name" value={form.name} onChange={e => setForm(p=>({...p,name:e.target.value}))} className="luxury-input" required /></div>
              <div><label className="block font-sans text-sm text-dark-text/70 mb-1.5">Email *</label><input name="email" type="email" value={form.email} onChange={e => setForm(p=>({...p,email:e.target.value}))} className="luxury-input" required /></div>
            </div>
            <div><label className="block font-sans text-sm text-dark-text/70 mb-1.5">Subject</label><input name="subject" value={form.subject} onChange={e => setForm(p=>({...p,subject:e.target.value}))} className="luxury-input" /></div>
            <div><label className="block font-sans text-sm text-dark-text/70 mb-1.5">Message *</label><textarea name="message" rows={5} value={form.message} onChange={e => setForm(p=>({...p,message:e.target.value}))} className="luxury-input resize-none" required /></div>
            <button type="submit" disabled={loading} className="btn-gold w-full py-3.5 flex items-center justify-center gap-2 disabled:opacity-60">
              <FiSend size={15} />{loading ? 'Sending...' : 'Send Message'}
            </button>
          </form>
        </div>
      </div>
    </PageLayout>
  )
}



