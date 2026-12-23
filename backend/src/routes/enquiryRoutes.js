import { Router } from 'express'
import { rateLimit } from 'express-rate-limit'
import { createEnquiry, listEnquiries, updateEnquiryStatus } from '../controllers/enquiryController.js'
import { adminAuth } from '../middleware/adminAuth.js'

const router = Router()
const enquiryLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  limit: 8,
  standardHeaders: 'draft-8',
  legacyHeaders: false,
  message: { message: 'Too many enquiries from this connection. Please try again later or use WhatsApp.' },
})
router.post('/', enquiryLimiter, createEnquiry)
router.get('/', adminAuth, listEnquiries)
router.patch('/:id/status', adminAuth, updateEnquiryStatus)
export default router
