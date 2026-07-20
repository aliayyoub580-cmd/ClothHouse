import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiPlay } from 'react-icons/fi'
import axios from 'axios'
import SectionTitle from '../ui/SectionTitle'

// Fallback demo — clothing-themed
const demoVideos = [
  { id: 1, title: 'Summer Lawn Collection Haul', customer: 'Ayesha K.', thumbnail: '/Hero img.png', youtube: '' },
  { id: 2, title: 'Styling a 3-Piece Suit', customer: 'Sara M.', thumbnail: '/Hero.jpg', youtube: '' },
  { id: 3, title: 'Eid Festive Outfit Review', customer: 'Hira B.', thumbnail: '/Hero img.png', youtube: '' },
]

export default function VideoSection() {
  const [videos, setVideos] = useState([])

  useEffect(() => {
    const load = async () => {
      try {
        const { data } = await axios.get('/api/videos')
        setVideos(data?.filter(v => v.active) || [])
      } catch { setVideos([]) }
    }
    load()
  }, [])

  const display = videos.length > 0 ? videos.slice(0, 3) : demoVideos

  return (
    <section className="py-16 bg-brown-dark" aria-labelledby="videos-heading">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <SectionTitle
          eyebrow="Customer Stories"
          title="See ClothHouse in Action"
          subtitle="Watch real customers style their favourite ClothHouse outfits."
          id="videos-heading"
        />

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {display.map((video, i) => (
            <motion.div
              key={video.id}
              initial={{ opacity: 0, y: 24 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.12, duration: 0.45 }}
              className="group relative rounded-2xl overflow-hidden bg-brown cursor-pointer shadow-luxury"
            >
              <img
                src={video.thumbnail}
                alt={video.title}
                loading="lazy"
                className="w-full h-56 object-cover opacity-70 group-hover:opacity-85 group-hover:scale-105 transition-all duration-500"
                onError={e => { e.target.onerror = null; e.target.src = '/Hero img.png' }}
              />
              {/* Play button */}
              <div className="absolute inset-0 flex items-center justify-center">
                <div className="w-14 h-14 bg-white/25 backdrop-blur-sm border-2 border-white rounded-full flex items-center justify-center group-hover:scale-110 group-hover:bg-gold/70 transition-all duration-300">
                  <FiPlay size={22} className="text-white ml-0.5" fill="currentColor" aria-hidden="true" />
                </div>
              </div>
              {/* Caption */}
              <div className="absolute bottom-0 left-0 right-0 p-4 bg-gradient-to-t from-brown-dark to-transparent">
                <p className="font-serif text-sm text-cream font-medium leading-snug">{video.title}</p>
                <p className="font-sans text-xs text-gold mt-1">— {video.customer}</p>
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}
