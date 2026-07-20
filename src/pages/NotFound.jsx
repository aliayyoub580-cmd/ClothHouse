import React from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'framer-motion'
import { Helmet } from 'react-helmet-async'
import PageLayout from '../components/layout/PageLayout'

export default function NotFound() {
  return (
    <PageLayout>
      <Helmet><title>Page Not Found – ClothHouse</title></Helmet>
      <div className="min-h-[75vh] flex items-center justify-center bg-cream">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center px-4"
        >
          <div className="font-serif text-[110px] leading-none text-brown/10 font-bold select-none">404</div>
          <h1 className="font-serif text-3xl text-dark-text mb-3 -mt-4">Page Not Found</h1>
          <p className="font-sans text-sm text-dark-text/45 mb-8 max-w-sm mx-auto">
            The page you're looking for doesn't exist or has been moved. Browse our collections below.
          </p>
          <div className="flex flex-wrap gap-3 justify-center">
            <Link to="/" className="btn-gold px-8 py-3 text-sm">Back to Home</Link>
            <Link to="/collection" className="btn-outline-gold px-8 py-3 text-sm">Browse Collections</Link>
          </div>
        </motion.div>
      </div>
    </PageLayout>
  )
}
