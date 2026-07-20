import React, { useEffect, useState } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import { motion } from 'framer-motion'
import axios from 'axios'
import PageLayout from '../components/layout/PageLayout'

export default function BlogDetails() {
  const { slug } = useParams()
  const [blog, setBlog] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get(`/api/blogs/${slug}`)
        setBlog(data)
      } catch { setBlog(null) } finally { setLoading(false) }
    }
    load()
  }, [slug])

  if (loading) return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 py-20 text-center text-dark-text/40">Loading article…</div>
    </PageLayout>
  )

  if (!blog) return (
    <PageLayout>
      <div className="max-w-3xl mx-auto px-4 py-20 text-center">
        <p className="font-serif text-2xl text-dark-text mb-4">Article Not Found</p>
        <Link to="/blogs" className="btn-gold px-6 py-2.5 text-sm inline-block">Back to Blog</Link>
      </div>
    </PageLayout>
  )

  return (
    <PageLayout>
      <Helmet>
        <title>{blog.meta_title || blog.title} – ClothHouse</title>
        <meta name="description" content={blog.meta_description || blog.excerpt} />
        <link rel="canonical" href={`/blog/${blog.slug}`} />
      </Helmet>

      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="flex items-center gap-2 text-xs font-sans text-dark-text/45 mb-8">
          <Link to="/" className="hover:text-brown">Home</Link>
          <span>/</span>
          <Link to="/blogs" className="hover:text-brown">Blog</Link>
          <span>/</span>
          <span className="text-brown line-clamp-1">{blog.title}</span>
        </nav>

        <motion.article initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45 }}>
          <p className="section-subtitle mb-3">
            {new Date(blog.created_at).toLocaleDateString('en-PK', { month: 'long', day: 'numeric', year: 'numeric' })}
          </p>
          <h1 className="font-serif text-3xl md:text-4xl lg:text-5xl font-medium text-dark-text mb-5 leading-tight">
            {blog.title}
          </h1>
          {blog.excerpt && (
            <p className="font-sans text-base text-dark-text/55 mb-7 leading-relaxed italic border-l-2 border-gold pl-4">
              {blog.excerpt}
            </p>
          )}
          <img
            src={blog.featured_image}
            alt={blog.title}
            className="w-full rounded-2xl mb-10 shadow-card object-cover"
            style={{ aspectRatio: '16/7' }}
            onError={e => { e.target.onerror = null; e.target.src = '/Hero img.png' }}
          />
          <div
            className="prose prose-neutral max-w-none font-sans text-dark-text/75 leading-loose"
            dangerouslySetInnerHTML={{ __html: blog.content || '<p>Full article content coming soon…</p>' }}
          />
        </motion.article>

        {/* CTA */}
        <div className="mt-14 glass-card p-8 text-center">
          <p className="font-serif text-2xl text-dark-text mb-2">Explore ClothHouse Collections</p>
          <p className="font-sans text-sm text-dark-text/55 mb-5">Discover premium Pakistani women's clothing for every occasion.</p>
          <Link to="/collection" className="btn-gold px-8 py-3 text-sm inline-block">Shop Now</Link>
        </div>
      </div>
    </PageLayout>
  )
}
