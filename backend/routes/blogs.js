const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const upload = require('../middleware/upload')
const supabase = require('../lib/supabase')

const uploadToStorage = async (file, prefix) => {
  const filename = `${Date.now()}-${prefix}-${file.originalname.replace(/\s+/g, '_')}`
  
  try {
    const { data, error } = await supabase.storage
      .from('blogs')
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: true })
    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from('blogs').getPublicUrl(filename)
      return publicUrl
    }
  } catch (e) {
    console.error("Upload to blogs bucket failed, trying review-media:", e)
  }

  try {
    const { data, error } = await supabase.storage
      .from('review-media')
      .upload(filename, file.buffer, { contentType: file.mimetype, upsert: true })
    if (!error && data) {
      const { data: { publicUrl } } = supabase.storage.from('review-media').getPublicUrl(filename)
      return publicUrl
    }
  } catch (e) {
    console.error("Upload to review-media bucket failed:", e)
  }

  return null
}

// Get all blogs (public gets published, admin gets all)
router.get('/', async (req, res) => {
  try {
    const includeUnpublished = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('blogs').select('*')
    if (!includeUnpublished) query = query.eq('published', true)

    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Get blog by slug
router.get('/:slug', async (req, res) => {
  try {
    const { data, error } = await supabase
      .from('blogs')
      .select('*')
      .eq('slug', req.params.slug)
      .maybeSingle()
    if (error) throw error
    if (!data) return res.status(404).json({ message: 'Blog post not found' })
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(404).json({ message: 'Blog post not found' })
  }
})

// Create blog (admin only)
router.post('/', adminAuth, upload.single('featured_image'), async (req, res) => {
  try {
    const { title, slug, excerpt, content, meta_title, meta_description, published } = req.body
    if (!title) return res.status(400).json({ message: 'Title is required' })

    let imageUrl = req.body.featured_image || ''
    if (req.file) {
      imageUrl = await uploadToStorage(req.file, 'blog') || ''
    }

    const payload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      excerpt: excerpt || '',
      content: content || '',
      featured_image: imageUrl,
      meta_title: meta_title || '',
      meta_description: meta_description || '',
      published: published === true || published === 'true',
      created_at: new Date().toISOString()
    }

    const { data, error } = await supabase.from('blogs').insert([payload]).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update blog (admin only)
router.put('/:id', adminAuth, upload.single('featured_image'), async (req, res) => {
  try {
    const { title, slug, excerpt, content, meta_title, meta_description, published } = req.body

    let imageUrl = req.body.featured_image || ''
    if (req.file) {
      imageUrl = await uploadToStorage(req.file, 'blog') || ''
    }

    const payload = {
      title,
      slug: slug || title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      excerpt: excerpt || '',
      content: content || '',
      featured_image: imageUrl,
      meta_title: meta_title || '',
      meta_description: meta_description || '',
      published: published === true || published === 'true',
      updated_at: new Date().toISOString()
    }

    const { data, error } = await supabase.from('blogs').update(payload).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete blog (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('blogs').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
