import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import { FiArrowRight } from 'react-icons/fi'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'
import { demoBlogs } from '../data/demoData'

export default function Blogs() {
  const [blogs, setBlogs] = useState(demoBlogs)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/blogs')
        if (data && data.length > 0) setBlogs(data)
      } catch { /* use demo */ } finally { setLoading(false) }
    }
    load()
  }, [])

  const published = blogs.filter(b => b.published)

  return (
    <PageLayout>
      <Helmet>
        <title>Style & Fashion Blog – ClothHouse</title>
        <meta name="description" content="Fashion tips, styling guides, and fabric care advice from ClothHouse — Pakistan's premium women's clothing brand." />
      </Helmet>

      <div className="bg-gradient-to-r from-ivory via-cream to-blush/40 py-14 text-center border-b border-border">
        <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }}>
          <p className="section-subtitle mb-2">ClothHouse Journal</p>
          <h1 className="section-title mb-3">Style & Fashion Blog</h1>
          <div className="gold-divider" />
        </motion.div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1,2,3].map(i => <div key={i} className="bg-white rounded-2xl border border-border animate-pulse h-72" />)}
          </div>
        ) : published.length === 0 ? (
          <div className="text-center py-16">
            <p className="font-serif text-xl text-dark-text/35">No articles published yet.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {published.map((blog, i) => (
              <motion.article
                key={blog.id || i}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.45 }}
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
                    <h2 className="font-serif text-lg font-medium text-dark-text hover:text-brown transition-colors mb-2 leading-snug line-clamp-2">
                      {blog.title}
                    </h2>
                  </Link>
                  <p className="font-sans text-sm text-dark-text/55 leading-relaxed mb-4 line-clamp-2">{blog.excerpt}</p>
                  <Link to={`/blog/${blog.slug}`} className="inline-flex items-center gap-1.5 text-sm font-sans text-brown hover:gap-3 transition-all duration-200">
                    Read Article <FiArrowRight size={14} />
                  </Link>
                </div>
              </motion.article>
            ))}
          </div>
        )}
      </div>
    </PageLayout>
  )
}
