import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiCheckCircle } from 'react-icons/fi'
import axios from 'axios'
import SectionTitle from '../ui/SectionTitle'
import StarRating from '../ui/StarRating'
import { demoReviews } from '../../data/demoData'

export default function ReviewsPreview() {
  const [reviews, setReviews] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/reviews')
        const list = data?.filter(r => r.active !== false) || []
        setReviews(list.length > 0 ? list.slice(0, 3) : demoReviews.slice(0, 3))
      } catch {
        setReviews(demoReviews.slice(0, 3))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading) return null
  if (reviews.length === 0) return null

  return (
    <section className="py-16 bg-ivory" aria-labelledby="reviews-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Customer Love"
          title="What Our Customers Say"
          subtitle="Thousands of women across Pakistan trust ClothHouse for their everyday and festive wear."
          id="reviews-heading"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {reviews.map((review, i) => (
            <motion.div
              key={review.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.45 }}
              className="bg-white rounded-2xl p-5 border border-border shadow-card hover:-translate-y-1 hover:shadow-luxury transition-all duration-300"
            >
              <StarRating rating={review.rating} size={13} />
              <p className="font-sans text-sm text-dark-text/65 leading-relaxed mt-3 mb-4 italic">
                "{review.text}"
              </p>
              <div className="flex items-center justify-between">
                <p className="font-sans font-medium text-sm text-dark-text">{review.customer}</p>
                {review.verified && (
                  <div className="flex items-center gap-1 text-green-500" aria-label="Verified purchase">
                    <FiCheckCircle size={12} />
                    <span className="text-xs font-sans">Verified</span>
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>

        <div className="text-center">
          <Link to="/reviews" className="btn-outline-gold text-sm px-10 py-3.5">
            See All Reviews
          </Link>
        </div>
      </div>
    </section>
  )
}
