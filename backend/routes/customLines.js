const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

const normalizeLineText = (text) => String(text || '').trim()

const findDuplicateLine = async (text, exceptId = null) => {
  const normalized = normalizeLineText(text).toLowerCase()
  const { data, error } = await supabase.from('custom_lines').select('id, text')
  if (error) throw error
  return (data || []).find((line) =>
    String(line.text || '').trim().toLowerCase() === normalized &&
    String(line.id) !== String(exceptId)
  )
}

// Get all custom lines (public gets active, admin gets all)
router.get('/', async (req, res) => {
  try {
    const includeInactive = req.query.all === '1' || req.query.all === 'true'
    let query = supabase.from('custom_lines').select('*')
    if (!includeInactive) query = query.eq('active', true)
    
    const { data, error } = await query.order('display_order', { ascending: true })
    if (error) throw error
    res.json(data || [])
  } catch (err) {
    console.error(err)
    res.json([])
  }
})

// Create custom line (admin only)
router.post('/', adminAuth, async (req, res) => {
  try {
    const { text, display_order, active } = req.body
    const cleanText = normalizeLineText(text)
    if (!cleanText) return res.status(400).json({ message: 'Text is required' })

    const duplicate = await findDuplicateLine(cleanText)
    if (duplicate) return res.status(409).json({ message: 'This custom line already exists' })

    const payload = {
      text: cleanText,
      display_order: parseInt(display_order, 10) || 0,
      active: active !== false
    }

    const { data, error } = await supabase.from('custom_lines').insert([payload]).select().single()
    if (error) throw error
    res.status(201).json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Update custom line (admin only)
router.put('/:id', adminAuth, async (req, res) => {
  try {
    const { text, display_order, active } = req.body
    const cleanText = normalizeLineText(text)
    if (!cleanText) return res.status(400).json({ message: 'Text is required' })

    const duplicate = await findDuplicateLine(cleanText, req.params.id)
    if (duplicate) return res.status(409).json({ message: 'This custom line already exists' })

    const payload = {
      text: cleanText,
      display_order: parseInt(display_order, 10) || 0,
      active: active !== false
    }

    const { data, error } = await supabase.from('custom_lines').update(payload).eq('id', req.params.id).select().single()
    if (error) throw error
    res.json(data)
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

// Delete custom line (admin only)
router.delete('/:id', adminAuth, async (req, res) => {
  try {
    const { error } = await supabase.from('custom_lines').delete().eq('id', req.params.id)
    if (error) throw error
    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
