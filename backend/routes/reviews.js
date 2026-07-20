const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const upload = require('../middleware/upload')
const supabase = require('../lib/supabase')

// Get all reviews (public gets active, admin gets all)
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('reviews').select('*')
    if (!includeInactive) query = query.eq('active', true)
    const { data, error } = await query.order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Create review (supports file upload or string image URL)
router.post('/', adminAuth, upload.single('image_file'), async (req, res) => {
  try {
    let imageUrl = req.body.image || ''

    if (req.file) {
      try {
        const filename = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`
        const { data, error } = await supabase.storage
          .from('review-media')
          .upload(filename, req.file.buffer, { contentType: req.file.mimetype, upsert: true })
        if (!error && data) {
          const { data: { publicUrl } } = supabase.storage.from('review-media').getPublicUrl(filename)
          imageUrl = publicUrl
        } else if (error) {
          console.error("Storage upload error:", error)
        }
      } catch (errUpload) {
        console.error("Storage upload catch block error:", errUpload)
      }
    }

    const payload = {
      product_id: req.body.product_id ? Number(req.body.product_id) : null,
      customer: req.body.customer || '',
      rating: parseInt(req.body.rating, 10) || 5,
      text: req.body.text || '',
      image: imageUrl,
      video: req.body.video || '',
      verified: req.body.verified === true || req.body.verified === 'true',
      active: req.body.active !== false && req.body.active !== 'false',
    }

    const { data, error } = await supabase.from('reviews').insert([payload]).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update review
router.put('/:id', adminAuth, upload.single('image_file'), async (req, res) => {
  try {
    let imageUrl = req.body.image || ''

    if (req.file) {
      try {
        const filename = `${Date.now()}-${req.file.originalname.replace(/\s+/g, '_')}`
        const { data, error } = await supabase.storage
          .from('review-media')
          .upload(filename, req.file.buffer, { contentType: req.file.mimetype, upsert: true })
        if (!error && data) {
          const { data: { publicUrl } } = supabase.storage.from('review-media').getPublicUrl(filename)
          imageUrl = publicUrl
        } else if (error) {
          console.error("Storage upload error:", error)
        }
      } catch (errUpload) {
        console.error("Storage upload catch block error:", errUpload)
      }
    }

    const payload = {
      product_id: req.body.product_id ? Number(req.body.product_id) : null,
      customer: req.body.customer || '',
      rating: parseInt(req.body.rating, 10) || 5,
      text: req.body.text || '',
      image: imageUrl,
      video: req.body.video || '',
      verified: req.body.verified === true || req.body.verified === 'true',
      active: req.body.active !== false && req.body.active !== 'false',
    }

    const { data, error } = await supabase.from('reviews').update(payload).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete review
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('reviews').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
