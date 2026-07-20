require('dotenv').config()
const express = require('express')
const cors = require('cors')
const helmet = require('helmet')
const rateLimit = require('express-rate-limit')
const path = require('path')

const app = express()
const PORT = process.env.PORT || 5000

// Security middleware
app.use(helmet())
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:3000',
  credentials: true,
}))
app.use(express.json({ limit: '10mb' }))
app.use(express.urlencoded({ extended: true, limit: '10mb' }))
app.use('/uploads', express.static(path.join(__dirname, 'uploads')))

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: { message: 'Too many requests, please try again later.' }
})
const strictLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
})
app.use('/api/', limiter)
app.use('/api/admin/login', strictLimiter)

// Routes
app.use('/api/admin', require('./routes/admin'))
app.use('/api/products', require('./routes/products'))
app.use('/api/orders', require('./routes/orders'))
app.use('/api/reviews', require('./routes/reviews'))
app.use('/api/blogs', require('./routes/blogs'))
app.use('/api/faqs', require('./routes/faqs'))
app.use('/api/settings', require('./routes/settings'))
app.use('/api/subscribers', require('./routes/subscribers'))
app.use('/api/collections', require('./routes/collections'))
app.use('/api/hero', require('./routes/hero'))
app.use('/api/banners', require('./routes/banners'))
app.use('/api/custom-lines', require('./routes/customLines'))
app.use('/api/admin/stats', require('./routes/stats'))

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

// 404 handler
app.use((req, res) => {
  res.status(404).json({ message: 'Route not found' })
})

// Error handler
app.use((err, req, res, next) => {
  console.error(err.stack)
  res.status(500).json({ message: 'Internal server error' })
})

if (require.main === module) {
  app.listen(PORT, () => {
    console.log(`ClothHouse API running on http://localhost:${PORT}`)
  })
}

module.exports = app
