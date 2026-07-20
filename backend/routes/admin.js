const express = require('express')
const router = express.Router()
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const adminAuth = require('../middleware/auth')
const supabase = require('../lib/supabase')

router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) return res.status(400).json({ message: 'Email and password required' })

    if (!process.env.JWT_SECRET) {
      return res.status(503).json({ message: 'Admin authentication is not configured' })
    }

    const normalizedEmail = String(email).trim().toLowerCase()
    const { data: admin, error } = await supabase
      .from('admins')
      .select('id, email, password_hash, role')
      .eq('email', normalizedEmail)
      .maybeSingle()

    if (error) throw error
    if (!admin || !(await bcrypt.compare(String(password), admin.password_hash))) {
      return res.status(401).json({ message: 'Invalid credentials' })
    }

    const token = jwt.sign(
      { id: admin.id, email: admin.email, role: admin.role || 'admin' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    )

    res.json({
      token,
      admin: { id: admin.id, email: admin.email, role: admin.role || 'admin' }
    })
  } catch (err) {
    res.status(500).json({ message: 'Server error' })
  }
})

router.get('/me', adminAuth, (req, res) => {
  res.json({ admin: req.admin })
})

module.exports = router
