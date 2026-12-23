import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { requestOtp, verifyOtp } from '../controllers/authController.js'

const router = Router()
const requestLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 3,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many code requests. Try again later.' },
})
const verifyLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  limit: 10,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many verification attempts. Try again later.' },
})
router.post('/request-otp', requestLimiter, requestOtp)
router.post('/verify-otp', verifyLimiter, verifyOtp)
export default router
