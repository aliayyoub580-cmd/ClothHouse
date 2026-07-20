import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'
import axios from 'axios'
import SectionTitle from '../ui/SectionTitle'
import { demoBlogs } from '../../data/demoData'

export default function BlogPreview() {
  const [blogs, setBlogs] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/blogs')
        const list = (data || []).filter(b => b.published)
        setBlogs(list.length > 0 ? list.slice(0, 3) : demoBlogs.slice(0, 3))
      } catch {
        setBlogs(demoBlogs.slice(0, 3))
      } finally {
        setLoading(false)
      }
    }
    load()
  }, [])

  if (loading || blogs.length === 0) return null

  return (
    <section className="py-16 bg-cream" aria-labelledby="blog-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Style Guide"
          title="From the ClothHouse Journal"
          subtitle="Fashion tips, styling guides, and fabric care advice for the modern Pakistani woman."
          id="blog-heading"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5 mb-10">
          {blogs.map((blog, i) => (
            <motion.article
              key={blog.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.45 }}
              className="bg-white rounded-2xl overflow-hidden shadow-card group hover:-translate-y-1.5 hover:shadow-luxury transition-all duration-300"
            >
              <Link to={`/blog/${blog.slug}`} className="block overflow-hidden aspect-video bg-blush">
                <img
                  src={blog.featured_image}
                  alt={blog.title}
                  loading="lazy"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                  onError={e => { e.target.onerror = null; e.target.src = '/Hero img.png' }}
                />
              </Link>
              <div className="p-5">
                <p className="section-subtitle text-[10px] mb-2">
                  {blog.created_at
                    ? new Date(blog.created_at).toLocaleDateString('en-PK', { month: 'long', day: 'numeric', year: 'numeric' })
                    : 'ClothHouse Blog'}
                </p>
                <Link to={`/blog/${blog.slug}`}>
                  <h3 className="font-serif text-base font-medium text-dark-text hover:text-brown transition-colors mb-2 line-clamp-2 leading-snug">
                    {blog.title}
                  </h3>
                </Link>
                {blog.excerpt && (
                  <p className="font-sans text-xs text-dark-text/55 line-clamp-2 mb-4 leading-relaxed">{blog.excerpt}</p>
                )}
                <Link
                  to={`/blog/${blog.slug}`}
                  className="inline-flex items-center gap-1.5 text-xs font-sans text-brown hover:gap-2.5 transition-all duration-200"
                >
                  Read More <FiArrowRight size={13} />
                </Link>
              </div>
            </motion.article>
          ))}
        </div>

        <div className="text-center">
          <Link to="/blogs" className="btn-outline-gold text-sm px-10 py-3.5">
            View All Articles
          </Link>
        </div>
      </div>
    </section>
  )
}
