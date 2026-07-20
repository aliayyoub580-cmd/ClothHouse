const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Get FAQs (public gets active, admin gets all)
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('faqs').select('*')
    if (!includeInactive) query = query.eq('active', true)
    
    const { data, error } = await query.order('display_order', { ascending: true })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Create FAQ (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { question, answer, display_order, active } = req.body
    if (!question || !answer) return res.status(400).json({ message: 'Question and answer required' })

    const payload = {
      question,
      answer,
      display_order: parseInt(display_order, 10) || 0,
      active: active !== false
    }

    const { data, error } = await supabase.from('faqs').insert([payload]).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update FAQ (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { question, answer, display_order, active } = req.body
    const payload = {
      question,
      answer,
      display_order: parseInt(display_order, 10) || 0,
      active: active !== false
    }

    const { data, error } = await supabase.from('faqs').update(payload).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete FAQ (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('faqs').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
