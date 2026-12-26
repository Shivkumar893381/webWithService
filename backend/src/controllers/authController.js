import { createHash, timingSafeEqual } from 'node:crypto'
import jwt from 'jsonwebtoken'

// Hashing gives equal lengths, so the comparison takes the same time for any input
const same = (a, b) => timingSafeEqual(createHash('sha256').update(a).digest(), createHash('sha256').update(b).digest())

export function login(req, res) {
  const { email, password } = req.body || {}
  if (typeof email !== 'string' || typeof password !== 'string') {
    return res.status(400).json({ message: 'Enter your email and password.' })
  }
  const adminEmail = process.env.ADMIN_EMAIL.toLowerCase()
  const emailOk = same(email.trim().toLowerCase(), adminEmail)
  const passwordOk = same(password, process.env.ADMIN_PASSWORD)
  if (!emailOk || !passwordOk) return res.status(401).json({ message: 'Wrong email or password.' })

  const token = jwt.sign({ adminId: adminEmail }, process.env.JWT_SECRET, { expiresIn: '8h' })
  res.json({ token, admin: { name: 'Admin', email: adminEmail } })
}
