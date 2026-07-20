const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Get hero section settings
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('hero_sections').select('*')
    if (!includeInactive) query = query.eq('active', true)

    const { data, error } = await query.order('id', { ascending: false }).limit(1).maybeSingle()
    if (error) throw error
    res.json(data || null)
  } catch (err) {
    console.error(err)
    res.json(null)
  }
})

// Update or create hero section settings
router.put('/', adminAuth, async (req, res) => {
  try {
    const payload = {
      eyebrow: req.body.eyebrow || '',
      title: req.body.title || '',
      subtitle: req.body.subtitle || '',
      description: req.body.description || '',
      btn1_text: req.body.btn1_text || 'Shop Now',
      btn1_link: req.body.btn1_link || '/collection',
      btn2_text: req.body.btn2_text || 'Explore Collections',
      btn2_link: req.body.btn2_link || '/collection',
      image: req.body.image || '',
      video_url: req.body.video_url || '',
      secondary_image: req.body.secondary_image || '',
      tertiary_image: req.body.tertiary_image || '',
      stat1_value: req.body.stat1_value || '',
      stat1_label: req.body.stat1_label || '',
      stat2_value: req.body.stat2_value || '',
      stat2_label: req.body.stat2_label || '',
      active: req.body.active !== false,
      updated_at: new Date().toISOString()
    }

    const { data: existing } = await supabase.from('hero_sections').select('id').limit(1)
    
    let result
    if (existing && existing.length > 0) {
      const { data, error } = await supabase
        .from('hero_sections')
        .update(payload)
        .eq('id', existing[0].id)
        .select()
        .single()
      if (error) throw error
      result = data
    } else {
      const { data, error } = await supabase
        .from('hero_sections')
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
