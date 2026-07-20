import React, { useEffect, useState } from 'react'
import { FiPlus, FiTrash2, FiEdit2, FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

export default function AdminCollections() {
  const [collections, setCollections] = useState([])
  const [loading, setLoading] = useState(true)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState({ name: '', slug: '', display_order: 0, active: true })
  const [newForm, setNewForm] = useState({ name: '', slug: '', display_order: 0 })

  const loadCollections = async () => {
    try {
      const { data } = await axios.get('/api/collections?all=1')
      setCollections(data || [])
    } catch {
      toast.error('Unable to load collections')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCollections()
  }, [])

  const startEdit = (col) => {
    setEditing(col.id)
    setForm({ name: col.name, slug: col.slug, display_order: col.display_order || 0, active: col.active })
  }
  const cancelEdit = () => setEditing(null)

  const saveEdit = async (id) => {
    if (!form.name.trim()) return toast.error('Collection name required')
    try {
      const payload = {
        ...form,
        slug: form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      }
      const { data } = await axios.put(`/api/collections/${id}`, payload)
      setCollections(cs => cs.map(c => c.id === id ? data : c))
      setEditing(null)
      toast.success('Collection updated')
    } catch {
      toast.error('Unable to update collection')
    }
  }

  const addCollection = async () => {
    if (!newForm.name.trim()) return toast.error('Collection name required')
    try {
      const payload = {
        name: newForm.name,
        slug: newForm.slug || newForm.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
        display_order: parseInt(newForm.display_order, 10) || 0,
        active: true
      }
      const { data } = await axios.post('/api/collections', payload)
      setCollections(cs => [...cs, data])
      setNewForm({ name: '', slug: '', display_order: 0 })
      toast.success('Collection added')
    } catch {
      toast.error('Unable to add collection')
    }
  }

  const deleteCol = async (id) => {
    if (!window.confirm('Delete collection?')) return
    try {
      await axios.delete(`/api/collections/${id}`)
      setCollections(cs => cs.filter(c => c.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Unable to delete collection')
    }
  }

  const toggleActive = async (col) => {
    try {
      const updatedActive = !col.active
      const { data } = await axios.put(`/api/collections/${col.id}`, {
        ...col,
        active: updatedActive
      })
      setCollections(cs => cs.map(c => c.id === col.id ? data : c))
      toast.success(`Collection turned ${updatedActive ? 'On' : 'Off'}`)
    } catch {
      toast.error('Unable to toggle status')
    }
  }

  return (
    <div className="max-w-2xl">
      <div className="mb-6"><h1 className="font-serif text-3xl text-white">Collections</h1><p className="font-sans text-sm text-gray-500 mt-1">Manage serum categories</p></div>

      {/* Existing Collections */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden mb-5">
        <div className="px-5 py-3 border-b border-gray-800 font-sans text-xs text-gray-500 uppercase tracking-widest">Existing Collections</div>
        <div className="divide-y divide-gray-800/50">
          {loading ? (
            <div className="p-5 text-center text-sm text-gray-500 font-sans">Loading collections...</div>
          ) : collections.length === 0 ? (
            <div className="p-5 text-center text-sm text-gray-500 font-sans">No collections found.</div>
          ) : collections.map(col => (
            <div key={col.id} className="flex items-center gap-4 px-5 py-3">
              {editing === col.id ? (
                <div className="flex-1 grid grid-cols-3 gap-2">
                  <input value={form.name} onChange={e => setForm(p => ({...p, name: e.target.value}))} className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-xs font-sans focus:outline-none focus:border-plum" placeholder="Name" />
                  <input value={form.slug} onChange={e => setForm(p => ({...p, slug: e.target.value}))} placeholder="Slug" className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-xs font-sans focus:outline-none focus:border-plum" />
                  <input type="number" value={form.display_order} onChange={e => setForm(p => ({...p, display_order: e.target.value}))} placeholder="Order" className="bg-gray-800 border border-gray-700 text-white rounded-lg px-3 py-1.5 text-xs font-sans focus:outline-none focus:border-plum" />
                </div>
              ) : (
                <div className="flex-1">
                  <span className="font-sans text-sm text-white font-medium">{col.name}</span>
                  <span className="font-sans text-xs text-gray-500 ml-2">/{col.slug}</span>
                  <span className="text-[10px] font-sans text-plum/80 bg-plum/10 px-2 py-0.5 rounded-full ml-3">Order: {col.display_order || 0}</span>
                </div>
              )}
              <div className="flex items-center gap-2 flex-shrink-0">
                <button onClick={() => toggleActive(col)} className={`text-xs font-sans px-2.5 py-0.5 rounded-full transition-all ${col.active ? 'bg-green-500/20 text-green-400' : 'bg-gray-700 text-gray-500 hover:bg-green-500/10 hover:text-green-400'}`}>
                  {col.active ? 'On' : 'Off'}
                </button>
                {editing === col.id ? (
                  <>
                    <button onClick={() => saveEdit(col.id)} className="p-1.5 text-plum hover:text-plum-light"><FiSave size={13} /></button>
                    <button onClick={cancelEdit} className="text-xs text-gray-500 hover:text-white">Cancel</button>
                  </>
                ) : (
                  <button onClick={() => startEdit(col)} className="p-1.5 text-gray-500 hover:text-plum"><FiEdit2 size={13} /></button>
                )}
                <button onClick={() => deleteCol(col.id)} className="p-1.5 text-gray-500 hover:text-red-400"><FiTrash2 size={13} /></button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Add New */}
      <div className="bg-gray-900 border border-gray-800 rounded-xl p-5">
        <p className="font-sans text-xs text-gray-500 uppercase tracking-widest mb-3 font-semibold">Add New Collection</p>
        <div className="grid grid-cols-3 gap-3 mb-3">
          <div className="col-span-1">
            <label className="block font-sans text-[10px] text-gray-400 mb-1 uppercase">Name *</label>
            <input value={newForm.name} onChange={e => setNewForm(p => ({...p, name: e.target.value}))} placeholder="e.g. Glow Serum" className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-xs font-sans focus:outline-none focus:border-plum" />
          </div>
          <div className="col-span-1">
            <label className="block font-sans text-[10px] text-gray-400 mb-1 uppercase">Slug (optional)</label>
            <input value={newForm.slug} onChange={e => setNewForm(p => ({...p, slug: e.target.value}))} placeholder="auto-generated" className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-xs font-sans focus:outline-none focus:border-plum" />
          </div>
          <div className="col-span-1">
            <label className="block font-sans text-[10px] text-gray-400 mb-1 uppercase">Order</label>
            <input type="number" value={newForm.display_order} onChange={e => setNewForm(p => ({...p, display_order: e.target.value}))} placeholder="0" className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-3 py-2.5 text-xs font-sans focus:outline-none focus:border-plum" />
          </div>
        </div>
        <button onClick={addCollection} className="flex items-center gap-2 bg-plum hover:bg-plum-light text-white font-sans font-semibold px-5 py-2.5 rounded-xl text-sm transition-all">
          <FiPlus size={14} /> Add Collection
        </button>
      </div>
    </div>
  )
}



