import React from 'react'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { Link } from 'react-router-dom'
import PageLayout from '../components/layout/PageLayout'

export default function AboutUs() {
  return (
    <PageLayout>
      <Helmet>
        <title>About Us – ClothHouse | Pakistani Women's Clothing</title>
        <meta name="description" content="Learn about ClothHouse — Pakistan's premium women's clothing brand offering elegant stitched, unstitched, lawn, formal, and festive collections." />
      </Helmet>

      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-14 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle mb-2">Our Story</p>
          <h1 className="section-title">About ClothHouse</h1>
          <div className="gold-divider mt-4" />
        </motion.div>
      </div>

      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 space-y-16">

        {/* Mission */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
          <motion.div initial={{ opacity: 0, x: -24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <p className="section-subtitle mb-3">Our Mission</p>
            <h2 className="font-serif text-3xl text-dark-text mb-5 leading-snug">
              Elegant Pakistani Clothing for Every Woman
            </h2>
            <p className="font-sans text-sm text-dark-text/65 leading-loose mb-4">
              ClothHouse was founded with a simple belief: every Pakistani woman deserves access to premium, 
              elegantly crafted clothing that celebrates her style and culture. We curate the finest stitched, 
              unstitched, lawn, and formal wear collections for every occasion.
            </p>
            <p className="font-sans text-sm text-dark-text/65 leading-loose mb-6">
              From everyday casual wear to grand festive and wedding ensembles, our collections are thoughtfully 
              designed to make you feel confident, beautiful, and truly yourself.
            </p>
            <Link to="/collection" className="btn-gold px-8 py-3 text-sm">Shop Our Collection</Link>
          </motion.div>
          <motion.div initial={{ opacity: 0, x: 24 }} whileInView={{ opacity: 1, x: 0 }} viewport={{ once: true }}>
            <img
              src="/Hero img.png"
              alt="ClothHouse premium Pakistani women's clothing"
              className="w-full rounded-2xl shadow-luxury object-cover"
              style={{ aspectRatio: '4/3' }}
            />
          </motion.div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
          {[
            { num: '2020', label: 'Established' },
            { num: '10K+', label: 'Happy Customers' },
            { num: '500+', label: 'Premium Designs' },
            { num: '4.9★', label: 'Average Rating' },
          ].map((s, i) => (
            <motion.div
              key={s.label}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-5 text-center"
            >
              <div className="font-serif text-3xl font-semibold text-brown">{s.num}</div>
              <div className="font-sans text-xs text-dark-text/50 mt-1.5">{s.label}</div>
            </motion.div>
          ))}
        </div>

        {/* Values */}
        <div>
          <div className="text-center mb-10">
            <p className="section-subtitle mb-2">What We Stand For</p>
            <h2 className="font-serif text-2xl md:text-3xl text-dark-text">Our Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { title: 'Premium Quality', desc: 'We source only the finest fabrics — lawn, chiffon, cotton, silk — to ensure every piece meets our high standards of quality and comfort.' },
              { title: 'Authentic Designs', desc: 'Our designs celebrate Pakistani culture and craftsmanship with intricate embroideries, block prints, and handcrafted details.' },
              { title: 'Customer First', desc: 'From sizing guidance to easy returns, our team is dedicated to making your shopping experience smooth and enjoyable.' },
            ].map((v, i) => (
              <motion.div
                key={v.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1 }}
                className="p-6 bg-white rounded-2xl border border-border shadow-card"
              >
                <h3 className="font-serif text-lg text-dark-text mb-3">{v.title}</h3>
                <p className="font-sans text-sm text-dark-text/60 leading-relaxed">{v.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </PageLayout>
  )
}
