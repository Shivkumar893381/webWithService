import mongoose from 'mongoose'

const themeSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  category: { type: String, required: true, trim: true, maxlength: 80 },
  description: { type: String, required: true, trim: true, maxlength: 2000 },
  imageUrl: { type: String, required: true },
  imagePublicId: { type: String, required: true },
  images: { type: [{ _id: false, url: String, publicId: String }], default: [] },
  previewUrl: { type: String, trim: true, maxlength: 500, default: '' },
  tags: { type: [String], default: [] },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

export default mongoose.model('Theme', themeSchema)
