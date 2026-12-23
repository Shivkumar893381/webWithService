import mongoose from 'mongoose'

const adminLoginCodeSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true, lowercase: true, trim: true },
  codeHash: { type: String, required: true },
  expiresAt: { type: Date, required: true, expires: 0 },
  attempts: { type: Number, default: 0 },
}, { timestamps: true })

export default mongoose.model('AdminLoginCode', adminLoginCodeSchema)
