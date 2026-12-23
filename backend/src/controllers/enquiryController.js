import { z } from 'zod'
import mongoose from 'mongoose'
import Enquiry from '../models/Enquiry.js'

const schema = z.object({
  name: z.string().trim().min(2, 'Name must be at least 2 characters.').max(100, 'Name is too long.'),
  email: z.string().trim().email('Please enter a valid email address.').max(150, 'Email is too long.'),
  phone: z.string().trim().min(8, 'Phone number must be at least 8 characters.').max(30, 'Phone number is too long.'),
  company: z.string().trim().max(120, 'Company name is too long.').optional().default(''),
  projectType: z.string().trim().min(2, 'Please select a project type.').max(100),
  budget: z.string().trim().max(80).optional().default('Not sure yet'),
  timeline: z.string().trim().max(80).optional().default('Flexible'),
  message: z.string().trim().min(10, 'Project details must be at least 10 characters.').max(5000, 'Project details are too long.'),
  consent: z.literal(true, { error: 'Please agree to be contacted about this enquiry.' }),
})

export async function createEnquiry(req, res, next) {
  try {
    // Honeypot: real visitors never see/fill this hidden field. Bots do. Pretend success, save nothing.
    if (typeof req.body?.website === 'string' && req.body.website.trim() !== '') {
      return res.status(201).json({ message: 'Enquiry received successfully.' })
    }
    const parsed = schema.safeParse(req.body)
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check the form details.' })
    const enquiry = await Enquiry.create(parsed.data)
    res.status(201).json({ message: 'Enquiry received successfully.', id: enquiry._id })
  } catch (error) { next(error) }
}
export async function listEnquiries(req, res, next) {
  try {
    const enquiries = await Enquiry.find().sort({ createdAt: -1 }).limit(300).lean()
    res.json({ enquiries })
  } catch (error) { next(error) }
}
export async function updateEnquiryStatus(req, res, next) {
  try {
    const allowed = ['New', 'Contacted', 'In Discussion', 'Converted', 'Closed']
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid enquiry id.' })
    if (!allowed.includes(req.body?.status)) return res.status(400).json({ message: 'Invalid status.' })
    const enquiry = await Enquiry.findByIdAndUpdate(req.params.id, { status: req.body.status }, { returnDocument: 'after' })
    if (!enquiry) return res.status(404).json({ message: 'Enquiry not found.' })
    res.json({ message: 'Status updated.', enquiry })
  } catch (error) { next(error) }
}
