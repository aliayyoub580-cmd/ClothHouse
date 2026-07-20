import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'
import axios from 'axios'
import { demoBanner } from '../../data/demoData'

export default function BannerSection() {
  const [banner, setBanner] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadBanner = async () => {
      try {
        const { data } = await axios.get('/api/banners')
        setBanner(data && data.active ? data : demoBanner.active ? demoBanner : null)
      } catch (err) {
        console.error(err)
        setBanner(demoBanner.active ? demoBanner : null)
      } finally {
        setLoading(false)
      }
    }
    loadBanner()
  }, [])

  if (loading || !banner) return null

  return (
    <section className="py-16 bg-cream" aria-label="Featured collection banner">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative overflow-hidden rounded-3xl bg-brown-dark shadow-luxury">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-0 items-center">

            {/* Text */}
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6 }}
              className="p-10 lg:p-14 relative z-10"
            >
              <p className="font-sans text-[11px] text-gold uppercase tracking-[0.22em] mb-4">New Collection</p>
              <h2 className="font-serif text-3xl md:text-4xl lg:text-5xl text-cream leading-tight mb-4">
                {banner.title}
              </h2>
              {banner.subtitle && (
                <p className="font-serif text-lg text-cream/60 italic mb-3">{banner.subtitle}</p>
              )}
              {banner.text && (
                <p className="font-sans text-sm text-cream/50 leading-relaxed mb-8 max-w-sm">
                  {banner.text}
                </p>
              )}
              <Link
                to={banner.btn_link || '/collection'}
                className="inline-flex items-center gap-2 bg-gold text-brown-dark font-sans font-semibold text-sm px-8 py-4 rounded-full hover:bg-gold-light transition-all duration-300 hover:shadow-glow"
              >
                {banner.btn_text || 'Shop Now'}
                <FiArrowRight size={16} />
              </Link>
            </motion.div>

            {/* Image */}
            <motion.div
              initial={{ opacity: 0, x: 30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.6, delay: 0.15 }}
              className="relative h-60 lg:h-full min-h-[340px]"
            >
              <img
                src={banner.image}
                alt={banner.title}
                className="absolute inset-0 w-full h-full object-cover"
                loading="lazy"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = '/Hero img.png'
                }}
              />
              <div className="absolute inset-0 bg-gradient-to-l from-transparent to-brown-dark/30" />
            </motion.div>
          </div>
        </div>
      </div>
    </section>
  )
}
