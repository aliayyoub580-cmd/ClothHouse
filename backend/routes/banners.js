const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Get banners section settings
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('banners').select('*')
    if (!includeInactive) query = query.eq('active', true)

    const { data, error } = await query.order('id', { ascending: false }).limit(1).maybeSingle()
    if (error) throw error
    res.json(data || null)
  } catch (err) {
    console.error(err)
    res.json(null)
  }
})

// Update or create banner section settings
router.put('/', adminAuth, async (req, res) => {
  try {
    const payload = {
      image: req.body.image || '',
      title: req.body.title || '',
      subtitle: req.body.subtitle || '',
      text: req.body.text || '',
      btn_text: req.body.btn_text || 'Shop Now',
      btn_link: req.body.btn_link || '/collection',
      active: req.body.active !== false,
      updated_at: new Date().toISOString()
    }

    const { data: existing } = await supabase.from('banners').select('id').limit(1)
    
    let result
    if (existing && existing.length > 0) {
      const { data, error } = await supabase
        .from('banners')
        .update(payload)
        .eq('id', existing[0].id)
        .select()
        .single()
      if (error) throw error
      result = data
    } else {
      const { data, error } = await supabase
        .from('banners')
        .insert([payload])
        .select()
        .single()
      if (error) throw error
      result = data
    }

    res.json(result)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
