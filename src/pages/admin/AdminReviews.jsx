import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave, FiUpload } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const emptyForm = { customer: '', rating: 5, text: '', product_id: '', verified: true, active: true, image: '', video: '' }

export default function AdminReviews() {
  const [reviews, setReviews] = useState([])
  const [products, setProducts] = useState([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)
  const [selectedFile, setSelectedFile] = useState(null)
  const [localPreview, setLocalPreview] = useState('')

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  useEffect(() => {
    const loadData = async () => {
      try {
        const [{ data: reviewsData }, { data: productsData }] = await Promise.all([
          axios.get('/api/reviews?all=1'),
          axios.get('/api/products?all=1')
        ])
        setReviews(reviewsData || [])
        setProducts(productsData || [])
      } catch {
        toast.error('Unable to load reviews')
      } finally {
        setLoading(false)
      }
    }

    loadData()
  }, [])

  const openEdit = (r) => {
    setEditing(r.id)
    setForm({ ...r, product_id: r.product_id || '' })
    setSelectedFile(null)
    setLocalPreview('')
    setModal(true)
  }
  
  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setSelectedFile(null)
    setLocalPreview('')
    setModal(true)
  }

  const handleFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setSelectedFile(file)
      setLocalPreview(URL.createObjectURL(file))
    }
  }

  const handleSave = async () => {
    if (!form.customer || !form.text) {
      return toast.error('Customer name and review text are required')
    }

    try {
      const formData = new FormData()
      formData.append('customer', form.customer)
      formData.append('rating', form.rating)
      formData.append('text', form.text)
      formData.append('product_id', form.product_id || '')
      formData.append('verified', form.verified)
      formData.append('active', form.active)
      formData.append('video', form.video || '')
      
      if (selectedFile) {
        formData.append('image_file', selectedFile)
      } else {
        formData.append('image', form.image || '')
      }

      let response
      if (editing) {
        response = await axios.put(`/api/reviews/${editing}`, formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setReviews((rs) => rs.map((r) => (r.id === editing ? response.data : r)))
        toast.success('Review updated')
      } else {
        response = await axios.post('/api/reviews', formData, {
          headers: { 'Content-Type': 'multipart/form-data' }
        })
        setReviews((rs) => [response.data, ...rs])
        toast.success('Review added')
      }
      setModal(false)
    } catch {
      toast.error('Unable to save review')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete review?')) return
    try {
      await axios.delete(`/api/reviews/${id}`)
      setReviews((rs) => rs.filter((r) => r.id !== id))
      toast.success('Deleted')
    } catch {
      toast.error('Unable to delete review')
    }
  }

  const getProductName = (pid) => {
    return products.find((p) => p.id === pid)?.name || 'ClothHouse Product'
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl text-white">Reviews</h1><p className="font-sans text-sm text-gray-500 mt-1">{reviews.length} reviews</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white font-sans font-semibold px-4 py-2.5 rounded-xl text-sm transition-all">
          <FiPlus size={16} /> Add Review
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-8 text-sm text-gray-500">Loading reviews...</div>
        ) : reviews.length === 0 ? (
          <div className="col-span-full text-center py-8 text-sm text-gray-500">No reviews found.</div>
        ) : reviews.map((r) => (
          <div key={r.id} className="bg-gray-900 border border-gray-800 rounded-xl p-4 flex flex-col justify-between">
            <div>
              {r.image && (
                <img
                  src={r.image}
                  alt=""
                  className="w-full h-40 object-cover rounded-lg mb-3"
                  onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/400x300/2B2118/FFF8F0?text=ClothHouse';
                  }}
                />
              )}
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-1">
                  {[1,2,3,4,5].map((s) => <span key={s} className={`text-sm ${s <= r.rating ? 'text-plum' : 'text-gray-700'}`}>★</span>)}
                </div>
                <span className={`text-[10px] font-sans px-2 py-0.5 rounded-full ${r.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                  {r.active ? 'Active' : 'Inactive'}
                </span>
              </div>
              <p className="font-sans text-sm text-gray-300 italic mb-3">"{r.text}"</p>
            </div>
            
            <div className="flex items-center justify-between pt-3 border-t border-gray-800/60 mt-3">
              <div>
                <p className="font-sans text-sm text-white font-medium">{r.customer}</p>
                <p className="font-sans text-[10px] text-plum truncate max-w-[120px]">{getProductName(r.product_id)}</p>
                {r.verified && <span className="text-[10px] text-green-400 font-sans block mt-0.5">✓ Verified Purchase</span>}
              </div>
              <div className="flex gap-2">
                <button onClick={() => openEdit(r)} className="p-1.5 text-gray-500 hover:text-plum"><FiEdit2 size={13} /></button>
                <button onClick={() => handleDelete(r.id)} className="p-1.5 text-gray-500 hover:text-red-400"><FiTrash2 size={13} /></button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-md max-h-[90vh] flex flex-col overflow-hidden">
              <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between z-10 bg-gray-900">
                <h2 className="font-serif text-xl text-white">{editing ? 'Edit Review' : 'Add Review'}</h2>
                <button onClick={() => setModal(false)}><FiX className="text-gray-400" size={18} /></button>
              </div>
              
              <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-gray-900">
                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest font-semibold">Customer Name *</label>
                  <input type="text" value={form.customer || ''} onChange={(e) => f('customer', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest font-semibold">Product Link</label>
                  <select value={form.product_id || ''} onChange={(e) => f('product_id', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum">
                    <option value="">General / Store-wide Review</option>
                    {products.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
                  </select>
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest font-semibold">Review Text *</label>
                  <textarea value={form.text || ''} onChange={(e) => f('text', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum resize-none" />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest font-semibold">Rating</label>
                    <select value={form.rating} onChange={(e) => f('rating', parseInt(e.target.value, 10))} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum">
                      {[5,4,3,2,1].map((r) => <option key={r} value={r}>{r} Stars</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest font-semibold font-semibold">Video URL (Optional)</label>
                    <input type="text" value={form.video || ''} onChange={(e) => f('video', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" placeholder="Youtube link" />
                  </div>
                </div>

                {/* Review media source selector */}
                <div className="border-t border-gray-800/80 pt-4">
                  <span className="block font-sans text-xs text-gray-400 mb-2 uppercase tracking-widest font-semibold">Review Image</span>
                  
                  <div className="grid grid-cols-2 gap-2 mb-3">
                    <label className="flex flex-col items-center justify-center gap-2 border border-gray-700 bg-gray-800 hover:border-plum rounded-xl p-3 cursor-pointer">
                      <FiUpload size={16} className="text-plum" />
                      <span className="font-sans text-[10px] text-gray-300 text-center uppercase tracking-wider">Upload File</span>
                      <input type="file" accept="image/*" className="hidden" onChange={handleFileChange} />
                    </label>
                    
                    <div className="flex flex-col justify-center">
                      <span className="text-[10px] font-sans text-gray-500 mb-1">Or paste external URL:</span>
                      <input
                        type="text"
                        value={form.image || ''}
                        onChange={(e) => {
                          f('image', e.target.value)
                          setSelectedFile(null)
                          setLocalPreview('')
                        }}
                        className="bg-gray-800 border border-gray-700 text-white rounded-lg px-2.5 py-1.5 text-xs font-sans focus:outline-none focus:border-plum"
                        placeholder="https://..."
                      />
                    </div>
                  </div>

                  {/* Image Preview Container */}
                  {(localPreview || form.image) && (
                    <div className="flex items-center gap-4 bg-gray-800/50 p-3 rounded-xl border border-gray-800">
                      <div className="w-16 h-16 bg-white border border-gray-800 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img
                          src={localPreview || form.image}
                          alt="Review Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://placehold.co/200x200/FFF8F0/2B2118?text=Broken+Image';
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-[10px] text-gray-400 block truncate">{selectedFile ? `File: ${selectedFile.name}` : `URL: ${form.image}`}</span>
                        <span className="text-[10px] text-plum uppercase tracking-widest block mt-0.5">Image Preview</span>
                      </div>
                    </div>
                  )}
                </div>

                <div className="flex gap-6 border-t border-gray-800/80 pt-4">
                  {[['verified', 'Verified Purchase'], ['active', 'Show on Website (Active)']].map(([key, label]) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={!!form[key]} onChange={(e) => f(key, e.target.checked)} className="accent-plum" />
                      <span className="font-sans text-sm text-gray-300">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="px-6 py-4 border-t border-gray-800 flex justify-end gap-3 z-10 bg-gray-900">
                <button onClick={() => setModal(false)} className="px-5 py-2.5 text-sm font-sans text-gray-400 border border-gray-700 rounded-xl">Cancel</button>
                <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 text-sm font-sans font-semibold bg-amber-700 hover:bg-amber-600 text-white rounded-xl transition-all">
                  <FiSave size={14} /> Save Review
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}



