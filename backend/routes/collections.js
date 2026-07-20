const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Get all collections (public gets active, admin gets all)
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('collections').select('*')
    if (!includeInactive) query = query.eq('active', true)
    
    const { data, error } = await query.order('display_order', { ascending: true })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Create collection (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { name, slug, description, active, display_order } = req.body
    if (!name) return res.status(400).json({ message: 'Name is required' })

    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: description || '',
      active: active !== false,
      display_order: parseInt(display_order, 10) || 0
    }

    const { data, error } = await supabase.from('collections').insert([payload]).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update collection (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { name, slug, description, active, display_order } = req.body
    const payload = {
      name,
      slug: slug || name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, ''),
      description: description || '',
      active: active !== false,
      display_order: parseInt(display_order, 10) || 0
    }

    const { data, error } = await supabase.from('collections').update(payload).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete collection (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('collections').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
