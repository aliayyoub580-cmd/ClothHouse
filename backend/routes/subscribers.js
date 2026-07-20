const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Subscribe (public)
router.post('/', async (req, res) => {
  try {
    const { email } = req.body
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return res.status(400).json({ message: 'Valid email required' })
    }

    const { data, error } = await supabase
      .from('subscribers')
      .upsert({ email, created_at: new Date().toISOString() }, { onConflict: 'email' })
      .select()
      .single()
      
    if (error) throw error
    res.status(201).json({ success: true, message: 'Subscribed successfully', data })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Get all subscribers (admin only)
router.get('/', adminAuth, async (req, res) => {
  try {
    const { data, error } = await supabase.from('subscribers').select('*').order('created_at', { ascending: false })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Delete subscriber (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('subscribers').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
