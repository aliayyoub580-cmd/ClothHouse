import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { FiPlus, FiEdit2, FiTrash2, FiX, FiSave } from 'react-icons/fi'
import toast from 'react-hot-toast'
import axios from 'axios'

const emptyForm = { title: '', slug: '', excerpt: '', content: '', featured_image: '', meta_title: '', meta_description: '', published: false }

export default function AdminBlogs() {
  const [blogs, setBlogs] = useState([])
  const [modal, setModal] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [loading, setLoading] = useState(true)

  const [imageSource, setImageSource] = useState('url') // 'url' | 'file'
  const [imageFile, setImageFile] = useState(null)
  const [imageLocalPreview, setImageLocalPreview] = useState('')

  const handleImageFileChange = (e) => {
    const file = e.target.files[0]
    if (file) {
      setImageFile(file)
      setImageLocalPreview(URL.createObjectURL(file))
    }
  }

  const handleTitleChange = (newTitle) => {
    setForm(p => {
      const generatedSlug = newTitle.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const oldSlug = p.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
      const shouldUpdateSlug = !p.slug || p.slug === oldSlug
      return {
        ...p,
        title: newTitle,
        slug: shouldUpdateSlug ? generatedSlug : p.slug
      }
    })
  }

  const f = (k, v) => setForm(p => ({ ...p, [k]: v }))

  const loadBlogs = async () => {
    try {
      const { data } = await axios.get('/api/blogs?all=1')
      setBlogs(data || [])
    } catch {
      toast.error('Unable to load blogs')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadBlogs()
  }, [])

  const openEdit = (b) => {
    setEditing(b.id)
    setForm({ ...b })
    setImageSource('url')
    setImageFile(null)
    setImageLocalPreview('')
    setModal(true)
  }
  
  const openAdd = () => {
    setEditing(null)
    setForm(emptyForm)
    setImageSource('url')
    setImageFile(null)
    setImageLocalPreview('')
    setModal(true)
  }

  const handleSave = async () => {
    if (!form.title) {
      return toast.error('Title is required')
    }

    const formData = new FormData()
    formData.append('title', form.title)
    formData.append('slug', form.slug || form.title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''))
    formData.append('excerpt', form.excerpt || '')
    formData.append('content', form.content || '')
    formData.append('meta_title', form.meta_title || '')
    formData.append('meta_description', form.meta_description || '')
    formData.append('published', form.published === true || form.published === 'true' ? 'true' : 'false')

    if (imageSource === 'file' && imageFile) {
      formData.append('featured_image', imageFile)
    } else {
      formData.append('featured_image', form.featured_image || '')
    }

    try {
      let response
      const headers = { 'Content-Type': 'multipart/form-data' }
      if (editing) {
        response = await axios.put(`/api/blogs/${editing}`, formData, { headers })
        setBlogs(bs => bs.map(b => b.id === editing ? response.data : b))
        toast.success('Blog updated')
      } else {
        response = await axios.post('/api/blogs', formData, { headers })
        setBlogs(bs => [response.data, ...bs])
        toast.success('Blog added')
      }
      setModal(false)
    } catch {
      toast.error('Unable to save blog')
    }
  }

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this blog?')) return
    try {
      await axios.delete(`/api/blogs/${id}`)
      setBlogs(bs => bs.filter(b => b.id !== id))
      toast.success('Blog deleted')
    } catch {
      toast.error('Unable to delete blog')
    }
  }

  const togglePublish = async (blog) => {
    try {
      const updatedPublished = !blog.published
      const { data } = await axios.put(`/api/blogs/${blog.id}`, {
        ...blog,
        published: updatedPublished
      })
      setBlogs(bs => bs.map(b => b.id === blog.id ? data : b))
      toast.success(`Blog is now a ${updatedPublished ? 'Published' : 'Draft'}`)
    } catch {
      toast.error('Unable to update blog publish status')
    }
  }

  return (
    <div>
      <div className="flex items-center justify-between mb-6">
        <div><h1 className="font-serif text-3xl text-white">Blogs</h1><p className="font-sans text-sm text-gray-500 mt-1">{blogs.length} blog posts</p></div>
        <button onClick={openAdd} className="flex items-center gap-2 bg-plum hover:bg-plum-light text-white font-sans font-semibold px-4 py-2.5 rounded-xl text-sm transition-all"><FiPlus size={16} /> Add Blog</button>
      </div>

      <div className="bg-gray-900 border border-gray-800 rounded-xl overflow-hidden">
        <table className="w-full">
          <thead><tr className="border-b border-gray-800">{['Image', 'Title', 'Date', 'Status', 'Actions'].map(h => <th key={h} className="text-left px-5 py-3 font-sans text-xs text-gray-500 uppercase tracking-widest">{h}</th>)}</tr></thead>
          <tbody className="divide-y divide-gray-800/50">
            {loading ? (
              <tr><td colSpan="5" className="px-5 py-8 text-center text-sm text-gray-500">Loading blog posts...</td></tr>
            ) : blogs.length === 0 ? (
              <tr><td colSpan="5" className="px-5 py-8 text-center text-sm text-gray-500">No blog posts found.</td></tr>
            ) : blogs.map(b => (
              <tr key={b.id} className="hover:bg-gray-800/30 transition-colors">
                <td className="px-5 py-3">
                  <img src={b.featured_image} alt="" className="w-14 h-10 object-cover rounded-lg" onError={(e) => {
                    e.target.onerror = null;
                    e.target.src = 'https://placehold.co/200x150/FFF8F0/2B2118?text=Journal';
                  }} />
                </td>
                <td className="px-5 py-3"><p className="font-sans text-sm text-white font-medium line-clamp-1">{b.title}</p><p className="font-sans text-xs text-gray-500 mt-0.5">/{b.slug}</p></td>
                <td className="px-5 py-3 font-sans text-xs text-gray-400">
                  {new Date(b.created_at).toLocaleDateString('en-PK', { month: 'short', day: 'numeric', year: 'numeric' })}
                </td>
                <td className="px-5 py-3">
                  <button onClick={() => togglePublish(b)} className={`text-xs font-sans px-2.5 py-1 rounded-full transition-all ${b.published ? 'bg-green-500/20 text-green-400 hover:bg-red-500/20 hover:text-red-400' : 'bg-gray-700 text-gray-400 hover:bg-green-500/20 hover:text-green-400'}`}>
                    {b.published ? 'Published' : 'Draft'}
                  </button>
                </td>
                <td className="px-5 py-3">
                  <div className="flex gap-2">
                    <button onClick={() => openEdit(b)} className="p-1.5 text-gray-500 hover:text-plum"><FiEdit2 size={13} /></button>
                    <button onClick={() => handleDelete(b.id)} className="p-1.5 text-gray-500 hover:text-red-400"><FiTrash2 size={13} /></button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <AnimatePresence>
        {modal && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70">
            <motion.div initial={{ scale: 0.95 }} animate={{ scale: 1 }} exit={{ scale: 0.95 }} className="bg-gray-900 border border-gray-700 rounded-2xl w-full max-w-xl max-h-[90vh] overflow-hidden flex flex-col">
              <div className="px-6 py-4 border-b border-gray-800 flex items-center justify-between sticky top-0 bg-gray-900 z-10">
                <h2 className="font-serif text-xl text-white">{editing ? 'Edit Blog' : 'Add Blog'}</h2>
                <button onClick={() => setModal(false)}><FiX className="text-gray-400" size={18} /></button>
              </div>
              <div className="p-6 space-y-4 overflow-y-auto flex-1 bg-gray-900">
                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Title</label>
                  <input type="text" value={form.title || ''} onChange={e => handleTitleChange(e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Slug</label>
                  <input type="text" value={form.slug || ''} onChange={e => f('slug', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>

                <div className="space-y-3 bg-gray-800/30 p-4 rounded-xl border border-gray-800/80">
                  <div className="flex items-center justify-between">
                    <label className="block font-sans text-xs font-semibold text-gray-300 uppercase tracking-widest">Featured Image</label>
                    <div className="flex bg-gray-850 rounded-lg p-0.5 border border-gray-750">
                      <button
                        type="button"
                        onClick={() => setImageSource('url')}
                        className={`px-3 py-1 text-xs font-sans rounded-md transition-all ${
                          imageSource === 'url'
                            ? 'bg-plum text-white font-semibold shadow-sm'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        URL
                      </button>
                      <button
                        type="button"
                        onClick={() => setImageSource('file')}
                        className={`px-3 py-1 text-xs font-sans rounded-md transition-all ${
                          imageSource === 'file'
                            ? 'bg-plum text-white font-semibold shadow-sm'
                            : 'text-gray-400 hover:text-white'
                        }`}
                      >
                        Device File
                      </button>
                    </div>
                  </div>

                  {imageSource === 'url' ? (
                    <input
                      type="text"
                      value={form.featured_image || ''}
                      onChange={(e) => f('featured_image', e.target.value)}
                      placeholder="/images/blog-image.png"
                      className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum"
                    />
                  ) : (
                    <div className="relative">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleImageFileChange}
                        className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum file:mr-4 file:py-1.5 file:px-3 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-gray-700 file:text-plum hover:file:bg-gray-650 cursor-pointer"
                      />
                    </div>
                  )}

                  {(imageSource === 'file' ? imageLocalPreview : form.featured_image) && (
                    <div className="flex items-center gap-4 bg-gray-900/60 p-3 rounded-xl border border-gray-800">
                      <div className="w-16 h-16 bg-gray-800 border border-gray-750 rounded-lg flex items-center justify-center overflow-hidden flex-shrink-0">
                        <img
                          src={imageSource === 'file' ? imageLocalPreview : form.featured_image}
                          alt="Featured Image Preview"
                          className="w-full h-full object-contain p-1"
                          onError={(e) => {
                            e.target.onerror = null;
                            e.target.src = 'https://placehold.co/200x200/2B2118/FFF8F0?text=Invalid+Image';
                          }}
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <span className="text-xs text-gray-400 block truncate">
                          {imageSource === 'file' ? 'Local file selected' : form.featured_image}
                        </span>
                        <span className="text-[10px] text-plum uppercase tracking-widest block mt-0.5">Live Preview</span>
                      </div>
                    </div>
                  )}
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Meta Title</label>
                  <input type="text" value={form.meta_title || ''} onChange={e => f('meta_title', e.target.value)} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum" />
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Meta Description</label>
                  <textarea value={form.meta_description || ''} onChange={e => f('meta_description', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum resize-none" />
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Excerpt</label>
                  <textarea value={form.excerpt || ''} onChange={e => f('excerpt', e.target.value)} rows={3} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum resize-none" />
                </div>

                <div>
                  <label className="block font-sans text-xs text-gray-400 mb-1.5 uppercase tracking-widest">Content (HTML)</label>
                  <textarea value={form.content || ''} onChange={e => f('content', e.target.value)} rows={8} className="w-full bg-gray-800 border border-gray-700 text-white rounded-xl px-4 py-3 text-sm font-sans focus:outline-none focus:border-plum resize-none" />
                </div>

                <label className="flex items-center gap-2 cursor-pointer">
                  <input type="checkbox" checked={!!form.published} onChange={e => f('published', e.target.checked)} className="accent-plum" />
                  <span className="font-sans text-sm text-gray-300">Published</span>
                </label>
              </div>
              <div className="px-6 py-4 border-t border-gray-800 flex justify-end gap-3 sticky bottom-0 bg-gray-900 z-10">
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



