import mongoose from 'mongoose'

export const MEDIA_PLACEMENTS = ['hero', 'showcase', 'work', 'project:3d-virtual-try-on', 'project:ai-memory-companion', 'project:ecommerce-store', 'project:business-website']

const mediaSchema = new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 120 },
  placement: { type: String, enum: MEDIA_PLACEMENTS },
  placements: { type: [{ type: String, enum: MEDIA_PLACEMENTS }], default: [] },
  description: { type: String, trim: true, maxlength: 500, default: '' },
  websiteUrl: { type: String, trim: true, maxlength: 500, default: '' },
  order: { type: Number, default: 0 },
  imageUrl: { type: String, default: '' }, // optional thumbnail
  imagePublicId: { type: String, default: '' },
  videoUrl: { type: String, default: '' },
  videoPublicId: { type: String, default: '' },
  isActive: { type: Boolean, default: true },
}, { timestamps: true })

mediaSchema.index({ placements: 1, order: 1 })

export default mongoose.model('Media', mediaSchema)
