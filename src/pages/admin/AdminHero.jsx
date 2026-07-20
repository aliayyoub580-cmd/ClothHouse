import React, { useEffect, useState } from 'react'
import { motion } from 'framer-motion'
import { FiSave, FiInfo } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import { demoHero } from '../../data/demoData'

/**
 * AdminHero — manages the fallback/CMS hero section content.
 * The homepage uses the static HeroSlider (4 public images).
 * This panel controls the database-driven hero fields (title, description, CTAs, stats)
 * used on other pages or if the admin enables the CMS hero layout.
 */

export default function AdminHero() {
  const [form, setForm] = useState(demoHero)
  const [loading, setLoading] = useState(true)
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  useEffect(() => {
    const loadHero = async () => {
      try {
        const { data } = await axios.get('/api/hero?all=1')
        if (data) {
          // Strip old skincare content on load if still present
          const cleanData = { ...data }
          const skincareFields = [
            'Scientific Glow', 'Molecular Extraction', 'Cell Regeneration',
            'Active Hydration', 'biocompatible', 'clinical precision'
          ]
          if (skincareFields.some(f => JSON.stringify(cleanData).includes(f))) {
            setForm(demoHero)
          } else {
            setForm(cleanData)
          }
        }
      } catch (err) {
        toast.error('Unable to load hero settings')
      } finally {
        setLoading(false)
      }
    }
    loadHero()
  }, [])

  const handleSave = async () => {
    try {
      const { data } = await axios.put('/api/hero', form)
      setForm(data)
      toast.success('Hero section updated successfully!')
    } catch {
      toast.error('Unable to save hero section changes')
    }
  }

  const fields = [
    { label: 'Eyebrow Text', key: 'eyebrow', type: 'text', placeholder: 'e.g. New Collection 2026' },
    { label: 'Hero Title', key: 'title', type: 'text', placeholder: 'e.g. Elegance Redefined' },
    { label: 'Subtitle', key: 'subtitle', type: 'text', placeholder: 'Optional subtitle' },
    { label: 'Description', key: 'description', type: 'textarea', placeholder: 'Hero section description text…' },
    { label: 'Button 1 Text', key: 'btn1_text', type: 'text', placeholder: 'Shop Collection' },
    { label: 'Button 1 Link', key: 'btn1_link', type: 'text', placeholder: '/collection' },
    { label: 'Button 2 Text', key: 'btn2_text', type: 'text', placeholder: 'New Arrivals' },
    { label: 'Button 2 Link', key: 'btn2_link', type: 'text', placeholder: '/collection/new-arrivals' },
    { label: 'Main Hero Image URL', key: 'image', type: 'text', placeholder: '/Hero img.png' },
    { label: 'Secondary Image URL', key: 'secondary_image', type: 'text', placeholder: '/Hero.jpg' },
    { label: 'Stat 1 Value', key: 'stat1_value', type: 'text', placeholder: '500+' },
    { label: 'Stat 1 Label', key: 'stat1_label', type: 'text', placeholder: 'Premium Designs' },
    { label: 'Stat 2 Value', key: 'stat2_value', type: 'text', placeholder: '10K+' },
    { label: 'Stat 2 Label', key: 'stat2_label', type: 'text', placeholder: 'Happy Customers' },
  ]

  if (loading) {
    return <div className="text-white font-sans text-sm">Loading hero settings…</div>
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white">Hero Section</h1>
        <p className="font-sans text-sm text-gray-500 mt-1">Manage homepage hero content and CTA copy</p>
      </div>

      {/* Slider info banner */}
      <div className="bg-amber-900/20 border border-amber-700/30 rounded-xl p-4 mb-5 flex gap-3">
        <FiInfo size={16} className="text-amber-400 flex-shrink-0 mt-0.5" />
        <div className="font-sans text-xs text-amber-300 leading-relaxed">
          <p className="font-semibold mb-1">Homepage uses the built-in 4-image slider</p>
          <p className="text-amber-400">
            The slider images are: <code className="bg-gray-800/60 px-1 rounded">/Hero img.png</code>, 
            <code className="bg-gray-800/60 px-1 rounded mx-1">/Hero.jpg</code>,
            <code className="bg-gray-800/60 px-1 rounded">/collection.png</code>, 
            <code className="bg-gray-800/60 px-1 rounded ml-1">/Makeup.png</code>. 
            These are stored in the <code className="bg-gray-800/60 px-1 rounded">/public</code> folder. 
            The fields below control supplemental hero content and CTA text.
          </p>
        </div>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        {fields.map(({ label, key, type, placeholder }) => (
          <div key={key}>
            <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">{label}</label>
            {type === 'textarea'
              ? <textarea
                  value={form[key] || ''}
                  onChange={e => f(key, e.target.value)}
                  rows={3}
                  placeholder={placeholder}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 resize-none placeholder-gray-600"
                />
              : <input
                  type="text"
                  value={form[key] || ''}
                  onChange={e => f(key, e.target.value)}
                  placeholder={placeholder}
                  className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 placeholder-gray-600"
                />
            }
          </div>
        ))}

        <label className="flex items-center gap-2 cursor-pointer pt-2">
          <input type="checkbox" checked={!!form.active} onChange={e => f('active', e.target.checked)} className="accent-amber-600" />
          <span className="font-sans text-sm text-gray-300">Hero Section Active</span>
        </label>

        {form.image && (
          <div className="space-y-2">
            <p className="font-sans text-xs text-gray-500 mb-2">Image Preview:</p>
            <div className="w-36 h-36 bg-white border border-gray-800 rounded-lg flex items-center justify-center overflow-hidden">
              <img
                src={form.image}
                alt="Hero Preview"
                className="w-full h-full object-cover"
                onError={(e) => {
                  e.target.onerror = null
                  e.target.src = 'https://placehold.co/300x300/F0E8DC/4A3728?text=ClothHouse'
                }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleSave}
          className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white font-sans font-semibold px-6 py-3 rounded-xl text-sm transition-all"
        >
          <FiSave size={15} /> Save Changes
        </button>
      </div>
    </div>
  )
}
