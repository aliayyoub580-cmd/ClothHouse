const express = require('express')
const router = express.Router()
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

// Get settings as key-value JSON
router.get('/', async (req, res) => {
  try {
    const { data, error } = await supabase.from('site_settings').select('*')
    if (error) throw error
    const settings = {}
    if (data) {
      data.forEach(item => {
        settings[item.key] = item.value
      })
    }
    res.json(settings)
  } catch (err) {
    console.error(err)
    res.json({})
  }
})

// Update settings
router.put('/', adminAuth, async (req, res) => {
  try {
    const updates = req.body
    const rows = Object.entries(updates).map(([key, value]) => ({
      key,
      value: value != null ? String(value) : '',
      updated_at: new Date().toISOString()
    }))

    for (const row of rows) {
      const { error } = await supabase
        .from('site_settings')
        .upsert(row, { onConflict: 'key' })
      if (error) throw error
    }

    res.json({ success: true })
  } catch (err) {
    console.error(err)
    res.status(500).json({ message: 'Server error' })
  }
})

module.exports = router
