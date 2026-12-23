import mongoose from 'mongoose'

const enquirySchema = new mongoose.Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 100 },
  email: { type: String, required: true, trim: true, lowercase: true, maxlength: 150 },
  phone: { type: String, required: true, trim: true, maxlength: 30 },
  company: { type: String, trim: true, maxlength: 120, default: '' },
  projectType: { type: String, required: true, trim: true, maxlength: 100 },
  budget: { type: String, trim: true, maxlength: 80, default: 'Not sure yet' },
  timeline: { type: String, trim: true, maxlength: 80, default: 'Flexible' },
  message: { type: String, required: true, trim: true, minlength: 10, maxlength: 5000 },
  consent: { type: Boolean, required: true, validate: v => v === true },
  status: { type: String, enum: ['New','Contacted','In Discussion','Converted','Closed'], default: 'New' },
}, { timestamps: true })

enquirySchema.index({ createdAt: -1 })
export default mongoose.model('Enquiry', enquirySchema)
