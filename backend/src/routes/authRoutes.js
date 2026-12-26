import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { login } from '../controllers/authController.js'

const router = Router()
// Blocks password guessing: 10 failed attempts per 15 minutes per IP
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  skipSuccessfulRequests: true,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many login attempts. Try again after 15 minutes.' },
})
router.post('/login', loginLimiter, login)
export default router
