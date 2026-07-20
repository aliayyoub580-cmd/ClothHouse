import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import axios from 'axios'
import { demoCustomLines } from '../../data/demoData'

export default function CustomLineBlock() {
  const [lines, setLines] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/custom-lines')
        setLines(data?.length > 0 ? data : demoCustomLines)
      } catch {
        setLines(demoCustomLines)
      }
    }
    load()
  }, [])

  const activeLines = lines
    .filter(l => l.active)
    .sort((a, b) => (a.display_order || a.order || 0) - (b.display_order || b.order || 0))

  if (activeLines.length === 0) return null

  return (
    <section className="py-8 bg-brown-dark overflow-hidden" aria-label="Brand taglines">
      <div className="max-w-5xl mx-auto px-4 sm:px-6">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="flex flex-wrap items-center justify-center gap-4 sm:gap-8"
        >
          {activeLines.map((line, idx) => (
            <React.Fragment key={line.id || idx}>
              <motion.span
                initial={{ opacity: 0, y: 8 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: idx * 0.12, duration: 0.4 }}
                className="font-serif text-lg sm:text-xl md:text-2xl italic text-cream/85"
              >
                {line.text}
              </motion.span>
              {idx < activeLines.length - 1 && (
                <span className="text-gold text-xl font-serif opacity-70" aria-hidden="true">✦</span>
              )}
            </React.Fragment>
          ))}
        </motion.div>
      </div>
    </section>
  )
}
