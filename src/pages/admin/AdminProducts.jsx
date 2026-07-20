import React, { useEffect, useState } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiSearch, FiX, FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const empty = {
  name: '', slug: '', short_description: '', description: '', price: '', cost_price: '', discount_price: '',
  stock: '', category: '', image: '', hover_image: '', badge: 'None', featured: false,
  active: true, rating: 4.5, benefits: '', ingredients: '', how_to_use: ''
}

export default function AdminProducts() {
  const [products, setProducts] = useState([])
  const [collections, setCollections] = useState([])
  const [search, setSearch] = useState('')
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(empty)
  const [loading, setLoading] = useState(true)

  const [mainSource, setMainSource] = useState('url')
  const [hoverSource, setHoverSource] = useState('url')
  const [mainFile, setMainFile] = useState(null)
  const [hoverFile, setHoverFile] = useState(null)
  const [mainLocalPreview, setMainLocalPreview] = useState('')
  const [hoverLocalPreview, setHoverLocalPreview] = useState('')

  const handleMainFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setMainFile(file)
      setMainLocalPreview(URL.createObjectURL(file))
    }
  }

  const handleHoverFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setHoverFile(file)
      setHoverLocalPreview(URL.createObjectURL(file))
    }
  }

  useEffect(() => {
    const loadData = async () => {
      try {
        const [{ data: productsData }, { data: collectionsData }] = await Promise.all([
          axios.get('/api/products/admin/all'),
          axios.get('/api/collections?all=1')
        ])
        setProducts(productsData || [])
        setCollections(collectionsData || [])
      } catch {
        toast.error('Unable to load products')
      } finally {
        setLoading(false)
      }
    }
    loadData()
  }, [])

  const filtered = products.filter((p) => p.name?.toLowerCase().includes(search.toLowerCase()))

  const openAdd = () => {
    setEditing(null)
    setForm(empty)
    setMainSource('url')
    setHoverSource('url')
    setMainFile(null)
    setHoverFile(null)
    setMainLocalPreview('')
    setHoverLocalPreview('')
    setModal(true)
  }

  const openEdit = (p) => {
    setEditing(p.id)
    setForm({
      ...p,
      benefits: p.benefits?.join('\n') || '',
      price: p.price,
      cost_price: p.cost_price || '',
      discount_price: p.discount_price || ''
    })
    setMainSource('url')
    setHoverSource('url')
    setMainFile(null)
    setHoverFile(null)
    setMainLocalPreview('')
    setHoverLocalPreview('')
    setModal(true)
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this product?')) return
    try {
      await axios.delete(`/api/products/${id}`)
      setProducts((ps) => ps.filter((p) => p.id !== id))
      toast.success('Product deleted')
    } catch {
      toast.error('Unable to delete product')
    }
  }

  const handleSave = async () => {
    if (!form.name || !form.price) {
      return toast.error('Name and price are required')
    }
    if (form.cost_price === '' || form.cost_price == null || Number(form.cost_price) <= 0) {
      return toast.error('Purchase price must be a positive number')
    }

    const formData = new FormData()
    formData.append('name', form.name)
    formData.append('slug', form.slug || form.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    formData.append('short_description', form.short_description || '')
    formData.append('description', form.description || '')
    formData.append('price', parseFloat(form.price) || 0)
    formData.append('cost_price', parseFloat(form.cost_price) || 0)
    formData.append('discount_price', form.discount_price === '' || form.discount_price == null ? '' : parseFloat(form.discount_price))
    formData.append('stock', parseInt(form.stock, 10) || 0)
    formData.append('rating', parseFloat(form.rating) || 4.5)
    formData.append('category', form.category || '')
    formData.append('badge', form.badge || 'None')
    formData.append('featured', form.featured === true || form.featured === 'true' ? 'true' : 'false')
    formData.append('active', form.active === false || form.active === 'false' ? 'false' : 'true')
    formData.append('ingredients', form.ingredients || '')
    formData.append('how_to_use', form.how_to_use || '')
    formData.append('benefits', form.benefits || '')

    if (mainSource === 'file' && mainFile) {
      formData.append('image', mainFile)
    } else {
      formData.append('image', form.image || '')
    }

    if (hoverSource === 'file' && hoverFile) {
      formData.append('hover_image', hoverFile)
    } else {
      formData.append('hover_image', form.hover_image || '')
    }

    try {
      let response
      const headers = { 'Content-Type': 'multipart/form-data' }
      if (editing) {
        response = await axios.put(`/api/products/${editing}`, formData, { headers })
        setProducts((ps) => ps.map((p) => (p.id === editing ? response.data : p)))
        toast.success('Product updated')
      } else {
        response = await axios.post('/api/products', formData, { headers })
        setProducts((ps) => [response.data, ...ps])
        toast.success('Product added')
      }
      setModal(false)
    } catch (err) {
      toast.error(err.response?.data?.message || 'Unable to save product')
    }
  }

  const f = (k, v) => setForm((p) => ({ ...p, [k]: v }))

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-serif text-3xl text-white">Products</h1>
          <p className="font-sans text-sm text-gray-500 mt-1">{products.length} total products</p>
        </div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-amber-700 hover:bg-amber-600 text-white font-sans font-semibold px-4 py-2.5 rounded-xl text-sm transition-all">
          <FiPlus size={16} /> Add Product
        </button>
      </div>

      <div className="relative mb-5">
        <FiSearch className="absolute left-3.5 top-3 text-gray-500" size={15} />
        <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search products..."
          className="w-full max-w-sm bg-gray-900 border border-gray-700 text-white rounded-xl pl-10 pr-4 py-2.5 text-sm font-sans focus:outline-none focus:border-amber-600 transition-all" />
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="border-b border-gray-800">
                {['Image', 'Name', 'Category', 'Price', 'Cost', 'Stock', 'Badge', 'Status', 'Actions'].map((h) => (
                  <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-800/50">
              {loading ? (
                <tr><td colSpan="9" className="px-5 py-8 text-center text-sm text-gray-500">Loading products...</td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan="9" className="px-5 py-8 text-center text-sm text-gray-500">No products found.</td></tr>
              ) : filtered.map((p) => (
                <tr key={p.id} className="hover:bg-gray-800/30 transition-colors">
                  <td className="px-5 py-3">
                    <img src={p.image} alt={p.name} className="w-12 h-12 object-contain bg-gray-800 rounded-lg p-1" onError={(e) => {
                      e.target.onerror = null;
                      e.target.src = 'https://placehold.co/100x100/2B2118/FFF8F0?text=ClothHouse';
                    }} />
                  </td>
                  <td className="px-5 py-3">
                    <p className="font-sans text-sm text-white font-medium line-clamp-1">{p.name}</p>
                    <p className="font-sans text-xs text-gray-500 mt-0.5">/{p.slug}</p>
                  </td>
                  <td className="px-5 py-3 font-sans text-xs text-gray-400">{p.category}</td>
                  <td className="px-5 py-3">
                    <p className="font-sans text-sm text-white">PKR {Number(p.discount_price || p.price).toLocaleString()}</p>
                    {p.discount_price && <p className="font-sans text-xs text-gray-500 line-through">PKR {Number(p.price).toLocaleString()}</p>}
                  </td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">PKR {Number(p.cost_price || 0).toLocaleString()}</td>
                  <td className="px-5 py-3 font-sans text-sm text-gray-300">{p.stock}</td>
                  <td className="px-5 py-3">
                    {p.badge && p.badge !== 'None' && (
                      <span className="text-xs font-sans px-2 py-1 bg-amber-900/30 text-amber-400 rounded-full">{p.badge}</span>
                    )}
                  </td>
                  <td className="px-5 py-3">
                    <span className={`text-xs font-sans px-2 py-1 rounded-full ${p.active ? 'bg-green-500/20 text-green-400' : 'bg-red-500/20 text-red-400'}`}>
                      {p.active ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2">
                      <button onClick={() => openEdit(p)} className="p-1.5 text-gray-400 hover:text-plum transition-colors"><FiEdit2 size={14} /></button>
                      <button onClick={() => handleDelete(p.id)} className="p-1.5 text-gray-400 hover:text-red-400 transition-colors"><FiTrash2 size={14} /></button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden">
              <div className="bg-gray-900 px-6 py-4 border-b border-gray-800 flex items-center justify-between z-10">
                <h2 className="font-serif text-xl text-white">{editing ? 'Edit Product' : 'Add Product'}</h2>
                <button onClick={() => setModal(false)} className="p-1.5 text-gray-500 hover:text-white"><FiX size={18} /></button>
              </div>
              
              <div className="p-6 space-y-4 overflow-y-auto flex-1">
                {[
                  { label: 'Product Name', key: 'name', type: 'text', required: true },
                  { label: 'Slug (URL)', key: 'slug', type: 'text', placeholder: 'auto-generated if empty' },
                  { label: 'Short Description', key: 'short_description', type: 'textarea' },
                  { label: 'Full Description', key: 'description', type: 'textarea' },
                ].map(({ label, key, type, required, placeholder }) => (
                  <div key={key}>
                    <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">{label}{required && ' *'}</label>
                    {type === 'textarea'
                      ? <textarea value={form[key] || ''} onChange={(e) => f(key, e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 resize-none" />
                      : <input type={type} placeholder={placeholder} value={form[key] || ''} onChange={(e) => f(key, e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" />
                    }
                  </div>
                ))}

                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Price (PKR) *</label>
                    <input type="number" min="0" step="0.01" value={form.price || ''} onChange={(e) => f('price', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" /></div>
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Purchase Price / Cost Price *</label>
                    <input type="number" min="0.01" step="0.01" value={form.cost_price || ''} onChange={(e) => f('cost_price', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" /></div>
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Discount Price</label>
                    <input type="number" min="0" step="0.01" value={form.discount_price || ''} onChange={(e) => f('discount_price', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" /></div>
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Stock</label>
                    <input type="number" value={form.stock || ''} onChange={(e) => f('stock', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" /></div>
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Rating</label>
                    <input type="number" min="1" max="5" step="0.1" value={form.rating || ''} onChange={(e) => f('rating', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600" /></div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Category</label>
                    <select value={form.category || ''} onChange={(e) => f('category', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600">
                      <option value="">Select Category</option>
                      {collections.map((c) => <option key={c.id} value={c.name}>{c.name}</option>)}
                    </select></div>
                  <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Badge</label>
                    <select value={form.badge || 'None'} onChange={(e) => f('badge', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600">
                      {['None', 'Best Seller', 'New Arrival'].map((b) => <option key={b}>{b}</option>)}
                    </select></div>
                </div>

                {[
                  {
                    label: 'Main Image',
                    key: 'image',
                    source: mainSource,
                    setSource: setMainSource,
                    fileChange: handleMainFileChange,
                    preview: mainSource === 'file' ? mainLocalPreview : form.image
                  },
                  {
                    label: 'Hover Image',
                    key: 'hover_image',
                    source: hoverSource,
                    setSource: setHoverSource,
                    fileChange: handleHoverFileChange,
                    preview: hoverSource === 'file' ? hoverLocalPreview : form.hover_image
                  }
                ].map(({ label, key, source, setSource, fileChange, preview }) => (
                  <div key={key} className="space-y-3 bg-gray-800/30 p-4 rounded-xl border border-gray-800/80">
                    <div className="flex items-center justify-between">
                      <label className="block font-sans text-xs font-semibold text-gray-300 uppercase tracking-widest">{label}</label>
                      <div className="flex bg-gray-850 rounded-lg p-0.5 border border-gray-750">
                        <button
                          type="button"
                          onClick={() => setSource('url')}
                          className={`px-3 py-1 text-xs font-sans rounded-md transition-all ${
                            source === 'url'
                              ? 'bg-amber-700 text-white font-semibold shadow-sm'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          URL
                        </button>
                        <button
                          type="button"
                          onClick={() => setSource('file')}
                          className={`px-3 py-1 text-xs font-sans rounded-md transition-all ${
                            source === 'file'
                              ? 'bg-amber-700 text-white font-semibold shadow-sm'
                              : 'text-gray-400 hover:text-white'
                          }`}
                        >
                          Device File
                        </button>
                      </div>
                    </div>

                    {source === 'url' ? (
                      <input
                        type="text"
                        value={form[key] || ''}
                        onChange={(e) => f(key, e.target.value)}
                        placeholder={`/images/${key}.png`}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600"
                      />
                    ) : (
                      <div className="relative">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={fileChange}
                          className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-plum hover:file:bg-gray-650 cursor-pointer"
                        />
                      </div>
                    )}

                    {preview && (
                      <div className="flex items-center gap-4 bg-gray-900/60 p-3 rounded-xl border border-gray-800">
                        <div className="w-16 h-16 bg-gray-800 border border-gray-750 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                          <img
                            src={preview}
                            alt={`${label} Preview`}
                            className="w-full h-full object-contain p-1"
                            onError={(e) => {
                              e.target.onerror = null;
                              e.target.src = 'https://placehold.co/200x200/2B2118/FFF8F0?text=Invalid+Image';
                            }}
                          />
                        </div>
                        <div className="min-w-0 flex-1">
                          <span className="text-xs text-gray-400 block truncate">{preview.startsWith('data:') || preview.startsWith('blob:') ? 'Local file selected' : preview}</span>
                          <span className="text-[10px] text-amber-400 uppercase tracking-widest block mt-0.5">Live Preview</span>
                        </div>
                      </div>
                    )}
                  </div>
                ))}

                <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Benefits (one per line)</label>
                  <textarea value={form.benefits || ''} onChange={(e) => f('benefits', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 resize-none" /></div>

                <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Ingredients</label>
                  <textarea value={form.ingredients || ''} onChange={(e) => f('ingredients', e.target.value)} rows={2} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 resize-none" /></div>

                <div><label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">How to Use</label>
                  <textarea value={form.how_to_use || ''} onChange={(e) => f('how_to_use', e.target.value)} rows={2} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-amber-600 resize-none" /></div>

                <div className="flex gap-6">
                  {[{ key: 'featured', label: 'Featured' }, { key: 'active', label: 'Active' }].map(({ key, label }) => (
                    <label key={key} className="flex items-center gap-2 cursor-pointer">
                      <input type="checkbox" checked={!!form[key]} onChange={(e) => f(key, e.target.checked)} className="accent-amber-700" />
                      <span className="font-sans text-sm text-gray-300">{label}</span>
                    </label>
                  ))}
                </div>
              </div>
              
              <div className="bg-gray-900 px-6 py-4 border-t border-gray-800 flex gap-3 justify-end z-10">
                <button onClick={() => setModal(false)} className="px-5 py-2.5 text-sm font-sans text-gray-400 border border-gray-700 rounded-xl hover:border-gray-500 transition-all">Cancel</button>
                <button onClick={handleSave} className="flex items-center gap-2 px-5 py-2.5 text-sm font-sans font-semibold bg-amber-700 hover:bg-amber-600 text-white rounded-xl transition-all">
                  <FiSave size={14} /> Save Product
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}




