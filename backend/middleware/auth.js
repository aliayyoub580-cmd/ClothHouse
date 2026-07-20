const jwt = require('jsonwebtoken')

module.exports = function adminAuth(req, res, next) {
  const auth = req.headers.authorization
  if (!auth || !auth.startsWith('Bearer ')) {
    return res.status(401).json({ message: 'Unauthorized' })
  }
  const token = auth.split(' ')[1]
  try {
    if (!process.env.JWT_SECRET) return res.status(503).json({ message: 'Admin authentication is not configured' })
    const decoded = jwt.verify(token, process.env.JWT_SECRET)
    if (decoded.role !== 'admin') return res.status(403).json({ message: 'Forbidden' })
    req.admin = decoded
    next()
  } catch {
    res.status(401).json({ message: 'Invalid or expired token' })
  }
}
