import React, { useEffect, useMemo, useState } from 'react'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import axios from 'axios'
import { FiCheckCircle } from 'react-icons/fi'
import PageLayout from '../components/layout/PageLayout'
import StarRating from '../components/ui/StarRating'
import SectionTitle from '../components/ui/SectionTitle'
import { demoReviews } from '../data/demoData'

export default function ReviewsGallery() {
  const [filter, setFilter] = useState('all')
  const [reviews, setReviews] = useState([])
  const [products, setProducts] = useState([])
  const filters = ['all', 'verified', 'image']

  useEffect(() => {
    const load = async () => {
      try {
        const [{ data: rv }, { data: pr }] = await Promise.all([
          axios.get('/api/reviews'),
          axios.get('/api/products'),
        ])
        setReviews(rv?.length > 0 ? rv : demoReviews)
        setProducts(pr || [])
      } catch {
        setReviews(demoReviews)
      }
    }
    load()
  }, [])

  const filtered = useMemo(() => reviews.filter(r => {
    if (filter === 'image') return r.image
    if (filter === 'verified') return r.verified
    return true
  }), [filter, reviews])

  return (
    <PageLayout>
      <Helmet>
        <title>Customer Reviews – ClothHouse | Pakistani Women's Clothing</title>
        <meta name="description" content="Read genuine customer reviews for ClothHouse Pakistani women's clothing collections." />
      </Helmet>

      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-14 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle mb-2">Real Experiences</p>
          <h1 className="section-title mb-3">Customer Reviews</h1>
          <div className="gold-divider" />
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {/* Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-5 mb-12">
          {[
            { num: '10,000+', label: 'Happy Customers' },
            { num: '4.9/5', label: 'Average Rating' },
            { num: '98%', label: 'Would Recommend' },
            { num: '100%', label: 'Verified Reviews' },
          ].map((stat, i) => (
            <motion.div
              key={stat.label}
              initial={{ opacity: 0, y: 16 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.1 }}
              className="glass-card p-5 text-center shadow-card hover:shadow-luxury transition-shadow"
            >
              <div className="font-serif text-3xl font-semibold text-brown mb-1">{stat.num}</div>
              <div className="font-sans text-xs text-dark-text/55">{stat.label}</div>
            </motion.div>
          ))}
        </div>

        <SectionTitle eyebrow="Reviews" title="What Our Customers Say" />

        {/* Filter buttons */}
        <div className="flex gap-2 flex-wrap mb-8">
          {filters.map(f => (
            <button
              key={f}
              onClick={() => setFilter(f)}
              className={`px-5 py-2 rounded-full text-sm font-sans capitalize transition-all ${
                filter === f
                  ? 'bg-brown text-cream'
                  : 'bg-white border border-border text-dark-text hover:border-brown hover:text-brown'
              }`}
            >
              {f === 'all' ? 'All Reviews' : f.charAt(0).toUpperCase() + f.slice(1)}
            </button>
          ))}
        </div>

        {/* Reviews grid */}
        {filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-serif text-xl text-dark-text/35">No reviews match this filter.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filtered.map((review, i) => {
              const product = products.find(p => p.id === review.product_id)
              return (
                <motion.div
                  key={review.id}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.06, duration: 0.4 }}
                  className="bg-white rounded-2xl overflow-hidden shadow-card border border-border/60 hover:-translate-y-1 hover:shadow-luxury transition-all duration-300"
                >
                  {review.image && (
                    <img
                      src={review.image}
                      alt={`Review by ${review.customer}`}
                      className="w-full h-52 object-cover"
                      loading="lazy"
                      onError={e => { e.target.onerror = null; e.target.src = '/Hero img.png' }}
                    />
                  )}
                  <div className="p-5">
                    <StarRating rating={review.rating} size={13} />
                    <p className="font-sans text-sm text-dark-text/65 italic mt-3 mb-4 leading-relaxed">"{review.text}"</p>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="font-sans font-medium text-sm text-dark-text">{review.customer}</p>
                        {product && (
                          <p className="font-sans text-xs text-brown/70 mt-0.5 line-clamp-1">{product.name}</p>
                        )}
                      </div>
                      {review.verified && (
                        <span className="flex items-center gap-1 text-xs text-green-500 font-sans">
                          <FiCheckCircle size={12} /> Verified
                        </span>
                      )}
                    </div>
                  </div>
                </motion.div>
              )
            })}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
