import React, { useEffect, useState } from 'react'
import { FiSave, FiPlus, FiTrash2 } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'
import { demoCollections } from '../../data/demoData'

const defaultAnnouncement = '🎉 Free Delivery on Orders Over PKR 3,000 | Cash on Delivery Available | New Arrivals Every Week 🎉'

export default function AdminHeader() {
  const [logo, setLogo] = useState('ClothHouse')
  const [announcement, setAnnouncement] = useState(defaultAnnouncement)
  const [announcementLink, setAnnouncementLink] = useState('')
  const [searchEnabled, setSearchEnabled] = useState(true)
  const [collections, setCollections] = useState(demoCollections)
  const [newCol, setNewCol] = useState('')
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    const loadSettings = async () => {
      try {
        const { data } = await axios.get('/api/settings')
        setLogo(data.logo_text || 'ClothHouse')
        setAnnouncement(data.announcement_text || defaultAnnouncement)
        setAnnouncementLink(data.announcement_link || '')
        setSearchEnabled(data.search_enabled !== 'false')
      } catch {
        toast.error('Unable to load header settings')
      } finally {
        setLoading(false)
      }
    }
    loadSettings()
  }, [])

  const handleSave = async () => {
    const link = announcementLink.trim()
    if (link && !link.startsWith('/') && !/^https?:\/\//i.test(link)) {
      toast.error('Announcement link must start with /, http://, or https://')
      return
    }
    setSaving(true)
    try {
      await axios.put('/api/settings', {
        logo_text: logo.trim(),
        announcement_text: announcement.trim(),
        announcement_link: link,
        search_enabled: String(searchEnabled),
      })
      toast.success('Header settings saved!')
    } catch {
      toast.error('Unable to save header settings')
    } finally {
      setSaving(false)
    }
  }

  const addCollection = () => {
    if (!newCol.trim()) return
    setCollections(cs => [...cs, { id: Date.now(), name: newCol, slug: newCol.toLowerCase().replace(/\s+/g, '-'), active: true }])
    setNewCol('')
  }

  const removeCollection = (id) => setCollections(cs => cs.filter(c => c.id !== id))

  return (
    <div className="max-w-2xl">
      <div className="mb-6">
        <h1 className="font-serif text-3xl text-white">Header Management</h1>
        <p className="font-sans text-sm text-gray-500 mt-1">Control your ClothHouse website header</p>
      </div>

      <div className="space-y-5">
        {/* General */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6 space-y-4">
          <h2 className="font-sans font-semibold text-white text-sm uppercase tracking-widest">General</h2>
          <div>
            <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Brand Name / Logo Text</label>
            <input type="text" value={logo} onChange={e => setLogo(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" />
          </div>
          <div>
            <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Announcement Bar Text</label>
            <input type="text" value={announcement} onChange={e => setAnnouncement(e.target.value)}
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" />
          </div>
          <div>
            <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Announcement Link (Optional)</label>
            <input type="text" value={announcementLink} onChange={e => setAnnouncementLink(e.target.value)}
              placeholder="/collection/sale or https://clothhouse.pk/sale"
              className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" />
            <p className="font-sans text-xs text-gray-500 mt-1.5">The entire announcement bar becomes clickable when a link is set.</p>
          </div>
          <label className="flex items-center gap-2 cursor-pointer">
            <input type="checkbox" checked={searchEnabled} onChange={e => setSearchEnabled(e.target.checked)} className="accent-amber-600" />
            <span className="font-sans text-sm text-gray-300">Enable Search Bar</span>
          </label>
        </div>

        {/* Collection Dropdown */}
        <div className="bg-gray-900 border border-gray-800 rounded-xl p-6">
          <h2 className="font-sans font-semibold text-white text-sm uppercase tracking-widest mb-4">Collection Dropdown</h2>
          <div className="space-y-2 mb-4">
            {collections.map(col => (
              <div key={col.id} className="flex items-center justify-between bg-gray-800 rounded-xl px-4 py-3">
                <div>
                  <span className="font-sans text-sm text-white">{col.name}</span>
                  <span className="font-sans text-xs text-gray-500 ml-2">/{col.slug}</span>
                </div>
                <button onClick={() => removeCollection(col.id)} className="text-gray-500 hover:text-red-400 transition-colors">
                  <FiTrash2 size={13} />
                </button>
              </div>
            ))}
          </div>
          <div className="flex gap-2">
            <input type="text" value={newCol} onChange={e => setNewCol(e.target.value)}
              placeholder="New collection name (e.g. Velvet Collection)"
              className="flex-1 bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600"
              onKeyDown={e => e.key === 'Enter' && addCollection()} />
            <button onClick={addCollection} className="flex items-center gap-1.5 bg-amber-900/30 hover:bg-amber-800/40 text-amber-400 px-4 py-2.5 rounded-xl text-sm font-sans transition-all">
              <FiPlus size={14} /> Add
            </button>
          </div>
        </div>

        <button onClick={handleSave} disabled={loading || saving}
          className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 disabled:opacity-60 disabled:cursor-not-allowed text-white font-sans font-semibold px-6 py-3 rounded-xl text-sm transition-all">
          <FiSave size={15} /> {saving ? 'Saving…' : 'Save All Settings'}
        </button>
      </div>
    </div>
  )
}
