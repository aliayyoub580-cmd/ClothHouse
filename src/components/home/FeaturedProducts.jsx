import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import axios from 'axios'
import SectionTitle from '../ui/SectionTitle'
import ProductCard from '../ui/ProductCard'
import { demoProducts } from '../../data/demoData'

export default function FeaturedProducts() {
  const [products, setProducts] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const loadFeatured = async () => {
      try {
        const { data } = await axios.get('/api/products')
        setProducts(data && data.length > 0 ? data : demoProducts)
      } catch (err) {
        console.error(err)
        setProducts(demoProducts)
      } finally {
        setLoading(false)
      }
    }
    loadFeatured()
  }, [])

  const featured = products.filter(p => p.active !== false && p.featured).slice(0, 8)
  const display = featured.length > 0 ? featured : products.slice(0, 8)

  if (loading) {
    return (
      <section className="py-20 bg-ivory">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-5">
            {[1, 2, 3, 4].map(i => (
              <div key={i} className="bg-white rounded-2xl border border-border animate-pulse" style={{ height: 320 }} />
            ))}
          </div>
        </div>
      </section>
    )
  }

  if (display.length === 0) return null

  return (
    <section className="py-20 bg-ivory" aria-labelledby="featured-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="New Arrivals"
          title="Featured Collection"
          subtitle="Handpicked premium Pakistani clothing — stitched, unstitched, and ready to wear."
          id="featured-heading"
        />

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5 mb-12">
          {display.map((product, i) => (
            <ProductCard key={product.id} product={product} index={i} />
          ))}
        </div>

        <div className="text-center">
          <Link to="/collection" className="btn-outline-gold text-sm px-10 py-3.5">
            View All Collections
          </Link>
        </div>
      </div>
    </section>
  )
}
