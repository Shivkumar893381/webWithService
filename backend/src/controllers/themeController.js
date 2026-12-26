import mongoose from 'mongoose'
import { z } from 'zod'
import Theme from '../models/Theme.js'
import cloudinary from '../config/cloudinary.js'

const themeSchema = z.object({
  title: z.string().trim().min(2).max(120),
  category: z.string().trim().min(2).max(80),
  description: z.string().trim().min(5).max(2000),
  imageUrl: z.string().url().refine((value) => value.startsWith('https://'), 'Theme image must use HTTPS.'),
  imagePublicId: z.string().trim().min(1).max(200),
  images: z.array(z.object({ url: z.string().url().startsWith('https://'), publicId: z.string().min(1).max(200) })).min(1).max(10),
  previewUrl: z.union([z.literal(''), z.string().url().regex(/^https?:/i)]).optional().default(''),
  tags: z.array(z.string().trim().min(1).max(40)).max(12).optional().default([]),
  isActive: z.boolean().optional().default(true),
})

// First image is the cover
const withCover = (data) => ({ ...data, imageUrl: data.images[0].url, imagePublicId: data.images[0].publicId })
const idsOf = (theme) => [...new Set([theme.imagePublicId, ...(theme.images || []).map((i) => i.publicId)].filter(Boolean))]
const destroyImages = (ids) => Promise.all(ids.map((id) => cloudinary.uploader.destroy(id, { resource_type: 'image' })))

const fill = (b = {}) => ({ ...b, imageUrl: b.images?.[0]?.url, imagePublicId: b.images?.[0]?.publicId })

function validateTheme(body) {
  return themeSchema.safeParse(body)
}

export async function listThemes(req, res, next) {
  try {
    const query = req.adminId ? {} : { isActive: true }
    const themes = await Theme.find(query).sort({ createdAt: -1 }).lean()
    res.set('Cache-Control', req.adminId ? 'no-store' : 'public, max-age=60, stale-while-revalidate=300')
    res.json({ themes })
  } catch (error) {
    next(error)
  }
}

export async function uploadThemeImage(req, res, next) {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: 'Cloudinary is not configured. Set its credentials in backend/.env.' })
    }
    if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' })

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        { folder: 'webwithservice/themes', resource_type: 'image' },
        (error, uploaded) => error ? reject(error) : resolve(uploaded),
      )
      stream.end(req.file.buffer)
    })
    res.status(201).json({ imageUrl: result.secure_url, imagePublicId: result.public_id })
  } catch (error) {
    next(error)
  }
}

export async function createTheme(req, res, next) {
  try {
    const parsed = validateTheme(fill(req.body))
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check the theme details.' })
    const theme = await Theme.create(withCover(parsed.data))
    res.status(201).json({ theme })
  } catch (error) {
    next(error)
  }
}

export async function updateTheme(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid theme id.' })
    const parsed = validateTheme(fill(req.body))
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check the theme details.' })

    const previous = await Theme.findById(req.params.id)
    if (!previous) return res.status(404).json({ message: 'Theme not found.' })
    const oldIds = idsOf(previous)
    const theme = await Theme.findByIdAndUpdate(req.params.id, withCover(parsed.data), { returnDocument: 'after', runValidators: true })
    await destroyImages(oldIds.filter((id) => !idsOf(theme).includes(id)))
    res.json({ theme })
  } catch (error) {
    next(error)
  }
}

export async function deleteTheme(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid theme id.' })
    const theme = await Theme.findById(req.params.id)
    if (!theme) return res.status(404).json({ message: 'Theme not found.' })
    await destroyImages(idsOf(theme))
    await theme.deleteOne()
    res.json({ message: 'Theme deleted.' })
  } catch (error) {
    next(error)
  }
}
