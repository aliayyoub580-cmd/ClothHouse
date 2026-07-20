import React, { useEffect, useState } from 'react'
import { FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import { demoBanner } from '../../data/demoData'

export default function AdminBanner() {
  const [form, setForm] = useState(demoBanner)
  const [loading, setLoading] = useState(true)
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  useEffect(() => {
    const loadBanner = async () => {
      try {
        const { data } = await axios.get('/api/banners?all=1')
        if (data) setForm(data)
      } catch {
        toast.error('Unable to load banner settings')
      } finally {
        setLoading(false)
      }
    }
    loadBanner()
  }, [])

  const handleSave = async () => {
    try {
      const { data } = await axios.put('/api/banners', form)
      setForm(data)
      toast.success('Banner updated successfully!')
    } catch {
      toast.error('Unable to save banner changes')
    }
  }

  if (loading) return <div className="text-white font-sans text-sm">Loading banner settings…</div>

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white">Banner Section</h1>
        <p className="font-sans text-sm text-gray-500 mt-1">Manage homepage promotional banner</p>
      </div>
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
        {[
          ['Banner Image URL', 'image'],
          ['Title', 'title'],
          ['Subtitle', 'subtitle'],
          ['Description Text', 'text'],
          ['Button Text', 'btn_text'],
          ['Button Link', 'btn_link'],
        ].map(([label, key]) => (
          <div key={key}>
            <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">{label}</label>
            <input
              type="text"
              value={form[key] || ''}
              onChange={e => f(key, e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600"
            />
          </div>
        ))}
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="checkbox" checked={!!form.active} onChange={e => f('active', e.target.checked)} className="accent-amber-600" />
          <span className="font-sans text-sm text-gray-300">Banner Active</span>
        </label>
        {form.image && (
          <div className="space-y-2">
            <p className="font-sans text-xs text-gray-500">Preview Image:</p>
            <img
              src={form.image}
              alt="Banner Preview"
              className="w-full h-40 object-cover rounded-xl"
              onError={e => { e.target.onerror = null; e.target.src = 'https://placehold.co/800x400/F0E8DC/4A3728?text=ClothHouse+Banner' }}
            />
          </div>
        )}
        <button onClick={handleSave} className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white font-sans font-semibold px-6 py-3 rounded-xl text-sm transition-all">
          <FiSave size={15} /> Save Changes
        </button>
      </div>
    </div>
  )
}
