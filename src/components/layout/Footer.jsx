import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { FiInstagram, FiFacebook, FiYoutube, FiMail } from 'react-icons/fi'
import { FaWhatsapp } from 'react-icons/fa'
import toast from 'react-hot-toast'
import axios from 'axios'
import { demoSiteSettings } from '../../data/demoData'

export default function Footer() {
  const [email, setEmail] = useState('')
  const [loading, setLoading] = useState(false)
  const [settings, setSettings] = useState(demoSiteSettings)

  useEffect(() => {
    const loadFooterData = async () => {
      try {
        const { data: settingsData } = await axios.get('/api/settings')
        if (settingsData && Object.keys(settingsData).length > 0) {
          setSettings(prev => ({ ...prev, ...settingsData }))
        }
      } catch (err) {
        console.error(err)
      }
    }
    loadFooterData()
  }, [])

  const handleSubscribe = async (e) => {
    e.preventDefault()
    if (!email) return
    setLoading(true)
    try {
      await axios.post('/api/subscribers', { email })
      toast.success('Thank you for subscribing to ClothHouse!')
      setEmail('')
    } catch {
      toast.error('Subscription failed. Please enter a valid email.')
    } finally {
      setLoading(false)
    }
  }

  const shopLinks = [
    { label: 'New Arrivals', to: '/collection/new-arrivals' },
    { label: 'Unstitched Suits', to: '/collection/unstitched' },
    { label: 'Stitched Suits', to: '/collection/stitched' },
    { label: 'Lawn Collection', to: '/collection/lawn-collection' },
    { label: 'Formal Wear', to: '/collection/formal-wear' },
    { label: 'Festive Wear', to: '/collection/festive-wear' },
    { label: 'Sale', to: '/collection/sale' },
  ]

  const serviceLinks = [
    { label: 'About Us', to: '/about' },
    { label: 'Contact Us', to: '/contact' },
    { label: 'Track Order', to: '/track-order' },
    { label: 'Customer Reviews', to: '/reviews' },
    { label: 'FAQs', to: '/faqs' },
    { label: 'Blogs', to: '/blogs' },
  ]

  const policyLinks = [
    { label: 'Privacy Policy', to: '/privacy-policy' },
    { label: 'Terms & Conditions', to: '/terms' },
    { label: 'Shipping Policy', to: '/shipping-policy' },
    { label: 'Return & Refund', to: '/return-refund' },
  ]

  const whatsappNumber = settings.whatsapp
    ? settings.whatsapp.replace(/\D/g, '')
    : '923001234567'

  return (
    <footer className="bg-brown-dark text-cream/80">
      {/* Newsletter Banner */}
      <div className="bg-brown border-b border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <p className="font-sans text-xs uppercase tracking-[0.2em] text-gold mb-1">Stay Updated</p>
            <h3 className="font-serif text-2xl text-cream">New arrivals & exclusive offers</h3>
          </div>
          <form onSubmit={handleSubscribe} className="flex gap-2 w-full md:w-auto">
            <label htmlFor="footer-email" className="sr-only">Email address</label>
            <input
              id="footer-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Your email address"
              className="flex-1 md:w-64 bg-cream/10 border border-cream/20 text-cream placeholder-cream/40 rounded-full px-5 py-2.5 text-sm font-sans focus:outline-none focus:border-gold"
              required
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-gold text-brown-dark font-sans font-semibold text-sm px-6 py-2.5 rounded-full hover:bg-gold-light transition-colors disabled:opacity-60 whitespace-nowrap"
            >
              {loading ? '...' : 'Subscribe'}
            </button>
          </form>
        </div>
      </div>

      {/* Main Footer */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-10">

          {/* Brand */}
          <div className="lg:col-span-2">
            <Link to="/" className="flex items-center gap-2.5 mb-5 group" aria-label="ClothHouse home">
              <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center">
                <span className="text-brown-dark font-serif font-bold text-base">C</span>
              </div>
              <span className="font-serif text-2xl font-semibold text-cream tracking-wide">ClothHouse</span>
            </Link>
            <p className="text-sm font-sans leading-relaxed text-cream/55 mb-6 max-w-xs">
              {settings.footer_text}
            </p>
            <div className="flex items-center gap-3 mb-6">
              {settings.instagram && (
                <a href={settings.instagram} target="_blank" rel="noreferrer" aria-label="Instagram" className="p-2 bg-cream/10 hover:bg-gold hover:text-brown-dark rounded-full transition-all duration-200">
                  <FiInstagram size={15} />
                </a>
              )}
              {settings.facebook && (
                <a href={settings.facebook} target="_blank" rel="noreferrer" aria-label="Facebook" className="p-2 bg-cream/10 hover:bg-gold hover:text-brown-dark rounded-full transition-all duration-200">
                  <FiFacebook size={15} />
                </a>
              )}
              <a href="#" aria-label="YouTube" className="p-2 bg-cream/10 hover:bg-gold hover:text-brown-dark rounded-full transition-all duration-200">
                <FiYoutube size={15} />
              </a>
              <a
                href={`https://wa.me/${whatsappNumber}`}
                target="_blank"
                rel="noreferrer"
                aria-label="WhatsApp"
                className="p-2 bg-cream/10 hover:bg-green-500 hover:text-white rounded-full transition-all duration-200"
              >
                <FaWhatsapp size={15} />
              </a>
            </div>
            {/* Contact */}
            <div className="space-y-2">
              {settings.email && (
                <a href={`mailto:${settings.email}`} className="flex items-center gap-2 text-xs font-sans text-cream/50 hover:text-gold transition-colors">
                  <FiMail size={13} />
                  {settings.email}
                </a>
              )}
              {settings.whatsapp && (
                <a href={`https://wa.me/${whatsappNumber}`} className="flex items-center gap-2 text-xs font-sans text-cream/50 hover:text-gold transition-colors">
                  <FaWhatsapp size={13} />
                  {settings.whatsapp}
                </a>
              )}
            </div>
          </div>

          {/* Shop */}
          <div>
            <h4 className="font-serif text-base text-cream mb-4">Shop</h4>
            <ul className="space-y-2.5">
              {shopLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-xs font-sans text-cream/55 hover:text-gold transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Customer Service */}
          <div>
            <h4 className="font-serif text-base text-cream mb-4">Customer Service</h4>
            <ul className="space-y-2.5">
              {serviceLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-xs font-sans text-cream/55 hover:text-gold transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Policies */}
          <div>
            <h4 className="font-serif text-base text-cream mb-4">Policies</h4>
            <ul className="space-y-2.5">
              {policyLinks.map((link) => (
                <li key={link.label}>
                  <Link to={link.to} className="text-xs font-sans text-cream/55 hover:text-gold transition-colors">
                    {link.label}
                  </Link>
                </li>
              ))}
            </ul>

            {/* Payment methods */}
            <div className="mt-6">
              <p className="font-sans text-[10px] uppercase tracking-widest text-cream/40 mb-3">Payment Methods</p>
              <div className="flex flex-wrap gap-2">
                {['JazzCash', 'Easypaisa', 'COD', 'Bank Transfer'].map((pm) => (
                  <span key={pm} className="text-[10px] font-sans px-2.5 py-1 bg-cream/8 border border-cream/15 rounded-md text-cream/50">
                    {pm}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Bar */}
      <div className="border-t border-cream/10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-3">
          <p className="text-xs font-sans text-cream/35">
            {settings.copyright || '© 2026 ClothHouse. All rights reserved.'}
          </p>
          <p className="text-xs font-sans text-cream/25">Crafted with care for Pakistani women</p>
        </div>
      </div>
    </footer>
  )
}
