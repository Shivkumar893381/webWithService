import jwt from 'jsonwebtoken'

export function adminAuth(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : null
  if (!token) return res.status(401).json({ message: 'Authentication required.' })
  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET, { algorithms: ['HS256'] })
    if (payload.adminId !== process.env.ADMIN_EMAIL.trim().toLowerCase()) {
      return res.status(401).json({ message: 'Session expired. Please log in again.' })
    }
    req.adminId = payload.adminId
    next()
  } catch {
    return res.status(401).json({ message: 'Session expired. Please log in again.' })
  }
}
