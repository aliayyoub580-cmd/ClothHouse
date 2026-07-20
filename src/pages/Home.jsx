import React from 'react'
import { Helmet } from 'react-helmet-async'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiPackage, FiShield, FiTruck, FiMessageCircle } from 'react-icons/fi'
import PageLayout from '../components/layout/PageLayout'
import HeroSlider from '../components/home/HeroSlider'
import CustomLineBlock from '../components/home/CustomLineBlock'
import FeaturedProducts from '../components/home/FeaturedProducts'
import BannerSection from '../components/home/BannerSection'
import ReviewsPreview from '../components/home/ReviewsPreview'
import FAQPreview from '../components/home/FAQPreview'
import BlogPreview from '../components/home/BlogPreview'

const CATEGORIES = [
  { label: 'Unstitched', to: '/collection/unstitched', emoji: '🧵', desc: 'Premium fabric sets' },
  { label: 'Stitched', to: '/collection/stitched', emoji: '👗', desc: 'Ready to wear' },
  { label: '2 Piece', to: '/collection/2-piece', emoji: '✂️', desc: 'Shirt & trouser' },
  { label: '3 Piece', to: '/collection/3-piece', emoji: '🪡', desc: 'With dupatta' },
  { label: 'Formal Wear', to: '/collection/formal-wear', emoji: '✨', desc: 'Elegant occasions' },
  { label: 'Casual Wear', to: '/collection/casual-wear', emoji: '🌿', desc: 'Everyday comfort' },
]

const FABRIC_LINKS = [
  { label: 'Lawn', to: '/collection/lawn-collection' },
  { label: 'Cotton', to: '/collection/cotton-collection' },
  { label: 'Chiffon', to: '/collection/chiffon-collection' },
  { label: 'Linen', to: '/collection/linen-collection' },
  { label: 'Organza', to: '/collection/organza-collection' },
  { label: 'Khaddar', to: '/collection/khaddar-collection' },
  { label: 'Velvet', to: '/collection/velvet-collection' },
]

const TRUST_POINTS = [
  { icon: FiPackage, title: 'Premium Fabrics', desc: 'Carefully sourced, high-quality Pakistani fabrics for every occasion.' },
  { icon: FiShield, title: 'Secure Checkout', desc: 'Your payment and personal information are fully protected.' },
  { icon: FiTruck, title: 'Nationwide Delivery', desc: 'We deliver across Pakistan with trusted courier partners.' },
  { icon: FiMessageCircle, title: 'Easy Support', desc: 'Reach us on WhatsApp for sizing, orders, and any help.' },
]

export default function Home() {
  return (
    <PageLayout>
      <Helmet>
        <title>ClothHouse | Pakistani Women's Clothing Online</title>
        <meta name="description" content="Discover elegant Pakistani women's clothing at ClothHouse. Shop stitched, unstitched, lawn, formal, casual and festive collections with nationwide delivery." />
        <meta property="og:title" content="ClothHouse | Pakistani Women's Clothing Online" />
        <meta property="og:description" content="Premium Pakistani women's clothing — stitched, unstitched, lawn, formal and festive collections." />
        <meta property="og:image" content="/Hero img.png" />
        <meta name="twitter:card" content="summary_large_image" />
        <script type="application/ld+json">{JSON.stringify({
          "@context": "https://schema.org",
          "@type": "WebSite",
          "name": "ClothHouse",
          "description": "Premium Pakistani women's clothing store",
          "url": "/"
        })}</script>
      </Helmet>

      {/* A. Hero Slider */}
      <HeroSlider />

      {/* Marquee / Custom Lines */}
      <CustomLineBlock />

      {/* B. Shop by Category */}
      <section className="py-16 bg-cream" aria-labelledby="categories-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="section-subtitle mb-2">Browse</p>
            <h2 id="categories-heading" className="section-title">Shop by Category</h2>
            <div className="gold-divider" />
          </div>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {CATEGORIES.map((cat, i) => (
              <motion.div
                key={cat.label}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.06 }}
              >
                <Link
                  to={cat.to}
                  className="group flex flex-col items-center justify-center p-5 rounded-2xl bg-white border border-border hover:border-brown/40 hover:shadow-luxury transition-all duration-300 text-center h-full"
                >
                  <span className="text-3xl mb-3" role="img" aria-hidden="true">{cat.emoji}</span>
                  <p className="font-serif text-sm font-medium text-dark-text group-hover:text-brown transition-colors leading-snug">{cat.label}</p>
                  <p className="font-sans text-[11px] text-dark-text/45 mt-1">{cat.desc}</p>
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* C. New Arrivals / Featured Products */}
      <FeaturedProducts />

      {/* D. Featured Collection Banner */}
      <BannerSection />

      {/* E. Shop by Fabric */}
      <section className="py-14 bg-blush/30" aria-labelledby="fabric-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <p className="section-subtitle mb-2">Material</p>
            <h2 id="fabric-heading" className="font-serif text-2xl md:text-3xl text-dark-text">Shop by Fabric</h2>
          </div>
          <div className="flex flex-wrap justify-center gap-3">
            {FABRIC_LINKS.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, scale: 0.9 }}
                whileInView={{ opacity: 1, scale: 1 }}
                viewport={{ once: true }}
                transition={{ duration: 0.3, delay: i * 0.05 }}
              >
                <Link
                  to={f.to}
                  className="px-6 py-2.5 font-sans text-sm font-medium text-brown-dark bg-white border border-border rounded-full hover:bg-brown hover:text-cream hover:border-brown transition-all duration-200 shadow-sm"
                >
                  {f.label}
                </Link>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* F. Why Shop with ClothHouse */}
      <section className="py-16 bg-cream" aria-labelledby="trust-heading">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-10">
            <p className="section-subtitle mb-2">Our Promise</p>
            <h2 id="trust-heading" className="section-title">Why Shop with ClothHouse</h2>
            <div className="gold-divider" />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {TRUST_POINTS.map((point, i) => (
              <motion.div
                key={point.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                className="text-center p-6 bg-white rounded-2xl border border-border shadow-card"
              >
                <div className="w-12 h-12 bg-blush rounded-full flex items-center justify-center mx-auto mb-4">
                  <point.icon size={22} className="text-brown" aria-hidden="true" />
                </div>
                <h3 className="font-serif text-lg text-dark-text mb-2">{point.title}</h3>
                <p className="font-sans text-xs text-dark-text/55 leading-relaxed">{point.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* G. Customer Reviews */}
      <ReviewsPreview />

      {/* H. FAQs */}
      <FAQPreview />

      {/* I. Blog */}
      <BlogPreview />
    </PageLayout>
  )
}
