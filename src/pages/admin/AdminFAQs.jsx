import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const emptyForm = { question: '', answer: '', display_order: 1, active: true }

export default function AdminFAQs() {
  const [faqs, setFaqs] = useState([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const loadFaqs = async () => {
    try {
      const { data } = await axios.get('/api/faqs?all=1')
      setFaqs(data || [])
    } catch {
      toast.error('Unable to load FAQs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadFaqs()
  }, [])

  const openEdit = (faq) => {
    setEditing(faq.id)
    setForm({ ...faq, display_order: faq.display_order || faq.order || 0 })
    setModal(true)
  }
  
  const openAdd = () => {
    setEditing(null)
    setForm({ ...emptyForm, display_order: faqs.length + 1 })
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.question || !form.answer) {
      return toast.error('Question and Answer are required')
    }

    const payload = {
      question: form.question,
      answer: form.answer,
      display_order: parseInt(form.display_order, 10) || 0,
      active: form.active !== false
    }

    try {
      let response
      if (editing) {
        response = await axios.put(`/api/faqs/${editing}`, payload)
        setFaqs(fs => fs.map(f => f.id === editing ? response.data : f))
        toast.success('FAQ updated')
      } else {
        response = await axios.post('/api/faqs', payload)
        setFaqs(fs => [...fs, response.data])
        toast.success('FAQ added')
      }
      setModal(false)
    } catch {
      toast.error('Unable to save FAQ')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete FAQ?')) return
    try {
      await axios.delete(`/api/faqs/${id}`)
      setFaqs(fs => fs.filter(f => f.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Unable to delete FAQ')
    }
  }

  const sortedFaqs = [...faqs].sort((a, b) => (a.display_order || a.order || 0) - (b.display_order || b.order || 0))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl text-white">FAQs</h1><p className="font-sans text-sm text-gray-500 mt-1">{faqs.length} questions</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-plum hover:bg-plum-light text-white font-sans font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"><FiPlus size={16} /> Add FAQ</button>
      </div>

      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-8 text-sm text-gray-500 font-sans">Loading FAQs...</div>
        ) : sortedFaqs.length === 0 ? (
          <div className="text-center py-8 text-sm text-gray-500 font-sans">No FAQs found.</div>
        ) : sortedFaqs.map(faq => (
          <div key={faq.id} className="bg-gray-900 border border-gray-800 rounded-xl p-5">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="text-xs font-sans text-plum bg-plum/10 px-2 py-0.5 rounded-full">#{faq.display_order || faq.order || 0}</span>
                  {!faq.active && <span className="text-xs font-sans text-gray-500 bg-gray-800 px-2 py-0.5 rounded-full">Inactive</span>}
                </div>
                <p className="font-sans font-medium text-white text-sm mb-2">{faq.question}</p>
                <p className="font-sans text-xs text-gray-400 leading-relaxed line-clamp-2">{faq.answer}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button onClick={() => openEdit(faq)} className="p-1.5 text-gray-500 hover:text-plum"><FiEdit2 size={14} /></button>
                <button onClick={() => handleDelete(faq.id)} className="p-1.5 text-gray-500 hover:text-red-400"><FiTrash2 size={14} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md max-h-[90vh] overflow-y-auto">
              <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between">
                <h2 className="font-serif text-xl text-white">{editing ? 'Edit FAQ' : 'Add FAQ'}</h2>
                <button onClick={() => setModal(false)}><FiX className="text-gray-400" size={18} /></button>
              </div>
              <div className="p-6 space-y-4">
                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Question *</label>
                  <input type="text" value={form.question} onChange={e => f('question', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>
                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Answer *</label>
                  <textarea value={form.answer} onChange={e => f('answer', e.target.value)} rows={5} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum resize-none" />
                </div>
                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Display Order</label>
                  <input type="number" value={form.display_order} onChange={e => f('display_order', parseInt(e.target.value, 10))} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>
                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!form.active} onChange={e => f('active', e.target.checked)} className="accent-plum" />
                  <span className="font-sans text-sm text-gray-300">Active</span>
                </label>
              </div>
              <div className="px-6 py-4 border-t border-gray-800 flex justify-end gap-3">
                <button onClick={() => setModal(false)} className="px-5 py-2.5 text-sm font-sans text-gray-400 border border-gray-700 rounded-xl">Cancel</button>
                <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 text-sm font-sans font-semibold bg-plum hover:bg-plum-light text-white rounded-xl transition-all"><FiSave size={14} /> Save</button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}



