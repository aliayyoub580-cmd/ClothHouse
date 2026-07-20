import React, { useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'

// Demo data — ClothHouse fashion videos
const demoVids = [
  { id: 1, title: 'New Arrivals Unboxing — Summer Lawn 2026', customer: 'Ayesha K.', thumbnail: '/Hero img.png', youtube: '', active: true },
  { id: 2, title: 'How to Style a 3-Piece Chiffon Suit', customer: 'Sara M.', thumbnail: '/Makeup.png', youtube: '', active: true },
]

const emptyForm = { title: '', customer: '', thumbnail: '', youtube: '', active: true }

export default function AdminVideos() {
  const [videos, setVideos] = useState(demoVids)
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const openEdit = (v) => { setEditing(v.id); setForm({ ...v }); setModal(true) }
  const openAdd = () => { setEditing(null); setForm(emptyForm); setModal(true) }

  const handleSave = () => {
    if (editing) { setVideos(vs => vs.map(v => v.id === editing ? { ...form, id: editing } : v)); toast.success('Video updated') }
    else { setVideos(vs => [...vs, { ...form, id: Date.now() }]); toast.success('Video added') }
    setModal(false)
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl text-white">Videos</h1><p className="font-sans text-sm text-gray-500 mt-1">{videos.length} videos</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white font-sans font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"><FiPlus size={16} /> Add Video</button>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {videos.map(v => (
          <div key={v.id} className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
            <img src={v.thumbnail} alt={v.title} className="w-full h-40 object-cover"
              onError={e => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x300/1c1917/d97706?text=ClothHouse' }} />
            <div className="p-4">
              <p className="font-sans text-sm text-white font-medium">{v.title}</p>
              <p className="font-sans text-xs text-amber-400 mt-1">{v.customer}</p>
              <div className="flex items-center justify-between mt-3">
                <span className={`text-xs font-sans px-2 py-0.5 rounded-full ${v.active ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-500'}`}>{v.active ? 'Active' : 'Inactive'}</span>
                <div className="flex gap-2">
                  <button onClick={() => openEdit(v)} className="p-1.5 text-gray-500 hover:text-amber-400"><FiEdit2 size={13} /></button>
                  <button onClick={() => { setVideos(vs => vs.filter(x => x.id !== v.id)); toast.success('Deleted') }} className="p-1.5 text-gray-500 hover:text-red-400"><FiTrash2 size={13} /></button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>
      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md p-6">
              <div className="flex items-center justify-between mb-5">
                <h2 className="font-serif text-xl text-white">{editing ? 'Edit Video' : 'Add Video'}</h2>
                <button onClick={() => setModal(false)}><FiX className="text-gray-400" size={18} /></button>
              </div>
              <div className="space-y-4">
                {[['Title', 'title'], ['Customer Name', 'customer'], ['Thumbnail URL', 'thumbnail'], ['YouTube URL', 'youtube']].map(([label, key]) => (
                  <div key={key}>
                    <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">{label}</label>
                    <input type="text" value={form[key]} onChange={e => f(key, e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" />
                  </div>
                ))}
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={form.active} onChange={e => f('active', e.target.checked)} className="accent-amber-600" />
                  <span className="font-sans text-sm text-gray-300">Active</span>
                </label>
              </div>
              <div className="flex justify-end gap-3 mt-6">
                <button onClick={() => setModal(false)} className="px-5 py-2.5 text-sm font-sans text-gray-400 border border-gray-700 rounded-xl">Cancel</button>
                <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 text-sm font-sans font-semibold bg-amber-700 hover:bg-amber-600 text-white rounded-xl transition-all"><FiSave size={14} /> Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
