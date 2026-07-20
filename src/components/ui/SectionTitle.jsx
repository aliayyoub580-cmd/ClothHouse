import React from 'react'
import { motion } from 'framer-motion'

export default function SectionTitle({ eyebrow, title, subtitle, center = true, id }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.45 }}
      className={`mb-10 ${center ? 'text-center' : ''}`}
    >
      {eyebrow && <p className="section-subtitle mb-2">{eyebrow}</p>}
      <h2 id={id} className="section-title mb-3">{title}</h2>
      {subtitle && (
        <p className="font-sans text-dark-text/55 max-w-2xl mx-auto text-sm leading-relaxed">{subtitle}</p>
      )}
      <div className={`h-px w-12 bg-gold mt-4 ${center ? 'mx-auto' : ''}`} />
    </motion.div>
  )
}
