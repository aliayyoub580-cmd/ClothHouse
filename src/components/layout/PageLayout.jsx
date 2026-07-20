import React from 'react'
import { motion } from 'framer-motion'
import Header from './Header'
import Footer from './Footer'

const pageVariants = {
  initial: { opacity: 0, y: 12 },
  in: { opacity: 1, y: 0 },
  out: { opacity: 0, y: -12 },
}

const pageTransition = { duration: 0.3, ease: 'easeOut' }

export default function PageLayout({ children, className = '' }) {
  return (
    <>
      <Header />
      <motion.main
        variants={pageVariants}
        initial="initial"
        animate="in"
        exit="out"
        transition={pageTransition}
        className={`min-h-screen ${className}`}
      >
        {children}
      </motion.main>
      <Footer />
    </>
  )
}



