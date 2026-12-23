import mongoose from 'mongoose'
import multer from 'multer'
import { z } from 'zod'
import Media, { MEDIA_PLACEMENTS } from '../models/Media.js'
import cloudinary from '../config/cloudinary.js'

const https = z.union([z.literal(''), z.string().url().startsWith('https://')]).default('')
const mediaSchema = z.object({
  title: z.string().trim().min(2).max(120),
  description: z.string().trim().min(10, 'Write at least 10 characters of description (used for SEO).').max(500),
  placements: z.array(z.enum(MEDIA_PLACEMENTS)).min(1, 'Choose at least one place to show this preview.').max(MEDIA_PLACEMENTS.length),
  websiteUrl: z.union([z.literal(''), z.string().trim().max(500).regex(/^https?:\/\/\S+$/i, 'Website URL must start with http:// or https://')]).default(''),
  order: z.coerce.number().int().min(0).max(999).default(0),
  videoUrl: z.string().url().startsWith('https://', 'Upload a video.'),
  videoPublicId: z.string().trim().min(1, 'Upload a video.').max(200),
  imageUrl: https,
  imagePublicId: z.string().trim().max(200).default(''),
  isActive: z.boolean().default(true),
})

function parseMediaBody(body = {}) {
  return mediaSchema.safeParse({
    ...body,
    placements: Array.isArray(body.placements) ? body.placements : body.placement ? [body.placement] : [],
  })
}

const videoStorage = {
  _handleFile(req, file, callback) {
    let completed = false
    const finish = (error, info) => {
      if (completed) return
      completed = true
      callback(error, info)
    }

    const uploadStream = cloudinary.uploader.upload_chunked_stream({
      folder: 'webwithservice/media',
      resource_type: 'video',
      chunk_size: 20 * 1024 * 1024,
    }, (error, result) => {
      if (error) {
        error.message ||= 'Cloudinary could not upload this video.'
        error.status = 502
        finish(error)
        return
      }
      finish(null, result)
    })

    file.stream.on('error', (error) => finish(error))
    uploadStream.on('error', (error) => {
      error.status ||= 502
      finish(error)
    })
    file.stream.pipe(uploadStream)
  },
  _removeFile(req, file, callback) {
    if (!file.public_id) return callback(null)
    cloudinary.uploader.destroy(file.public_id, { resource_type: 'video' }).then(() => callback(null), callback)
  },
}

const videoUpload = multer({
  storage: videoStorage,
  limits: { fileSize: 2 * 1024 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (['video/mp4', 'video/webm', 'video/quicktime', 'video/x-matroska'].includes(file.mimetype)) return callback(null, true)
    callback(new Error('Upload an MP4, WEBM, MOV or MKV video.'))
  },
})

function isCloudinaryConfigured() {
  return process.env.CLOUDINARY_CLOUD_NAME && process.env.CLOUDINARY_API_KEY && process.env.CLOUDINARY_API_SECRET
}

export function handleVideoUpload(req, res, next) {
  if (!isCloudinaryConfigured()) {
    return res.status(503).json({ message: 'Cloudinary is not configured. Set its credentials in backend/.env.' })
  }
  videoUpload.single('video')(req, res, (error) => {
    if (!error) return next()
    const status = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE' ? 413 : error.status || 400
    return res.status(status).json({ message: error.message || 'Could not upload this video.' })
  })
}

// Adds a thumbnail (from the video itself when none was uploaded) and a fallback source
function present(item) {
  if (!item.videoPublicId) return item
  const base = { secure: true, resource_type: 'video' }
  return {
    ...item,
    placements: item.placements?.length ? item.placements : item.placement ? [item.placement] : [],
    description: item.description || item.altText || item.title,
    posterUrl: item.imageUrl || cloudinary.url(item.videoPublicId, { ...base, format: 'jpg', transformation: [{ start_offset: 'auto' }, { width: 1280, crop: 'limit', quality: 'auto' }] }),
    fallbackUrl: cloudinary.url(item.videoPublicId, base),
  }
}

export async function listMedia(req, res, next) {
  try {
    const query = req.adminId ? {} : { isActive: true, videoUrl: { $ne: '' } }
    const media = await Media.find(query).sort({ order: 1, createdAt: -1 }).lean()
    res.set('Cache-Control', req.adminId ? 'no-store' : 'public, max-age=60, stale-while-revalidate=300')
    res.json({ media: media.map(present) })
  } catch (error) {
    next(error)
  }
}

export async function uploadMediaImage(req, res, next) {
  try {
    if (!process.env.CLOUDINARY_CLOUD_NAME || !process.env.CLOUDINARY_API_KEY || !process.env.CLOUDINARY_API_SECRET) {
      return res.status(503).json({ message: 'Cloudinary is not configured. Set its credentials in backend/.env.' })
    }
    if (!req.file) return res.status(400).json({ message: 'Choose an image to upload.' })

    const result = await new Promise((resolve, reject) => {
      const stream = cloudinary.uploader.upload_stream(
        {
          folder: 'webwithservice/media',
          resource_type: 'image',
          transformation: [{ width: 1600, height: 1000, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
        },
        (error, uploaded) => error ? reject(error) : resolve(uploaded),
      )
      stream.end(req.file.buffer)
    })
    res.status(201).json({ imageUrl: result.secure_url, imagePublicId: result.public_id })
  } catch (error) {
    next(error)
  }
}

export async function uploadMediaVideo(req, res, next) {
  try {
    if (!req.file) return res.status(400).json({ message: 'Choose a video to upload.' })
    const videoUrl = cloudinary.url(req.file.public_id, {
      secure: true,
      resource_type: 'video',
      transformation: [{ width: 1920, crop: 'limit', quality: 'auto', fetch_format: 'auto' }],
    })
    res.status(201).json({
      videoUrl,
      videoPublicId: req.file.public_id,
      bytes: req.file.bytes,
    })
  } catch (error) {
    next(error)
  }
}

export async function createMedia(req, res, next) {
  try {
    const parsed = parseMediaBody(req.body)
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check the video details.' })
    const placements = parsed.data.placements
    res.status(201).json({ media: await Media.create({ ...parsed.data, placement: placements[0] }) })
  } catch (error) {
    next(error)
  }
}

export async function updateMedia(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid media id.' })
    const parsed = parseMediaBody(req.body)
    if (!parsed.success) return res.status(400).json({ message: parsed.error.issues[0]?.message || 'Please check the media details.' })

    const previous = await Media.findById(req.params.id)
    if (!previous) return res.status(404).json({ message: 'Media not found.' })
    const oldImagePublicId = previous.imagePublicId
    const oldVideoPublicId = previous.videoPublicId
    const placements = parsed.data.placements
    const media = await Media.findByIdAndUpdate(req.params.id, { ...parsed.data, placement: placements[0] }, { returnDocument: 'after', runValidators: true })
    const cleanups = []
    if (oldImagePublicId && oldImagePublicId !== media.imagePublicId) {
      cleanups.push(cloudinary.uploader.destroy(oldImagePublicId, { resource_type: 'image' }))
    }
    if (oldVideoPublicId && oldVideoPublicId !== media.videoPublicId) {
      cleanups.push(cloudinary.uploader.destroy(oldVideoPublicId, { resource_type: 'video' }))
    }
    await Promise.all(cleanups)
    res.json({ media })
  } catch (error) {
    next(error)
  }
}

export async function deleteMedia(req, res, next) {
  try {
    if (!mongoose.isValidObjectId(req.params.id)) return res.status(400).json({ message: 'Invalid media id.' })
    const media = await Media.findById(req.params.id)
    if (!media) return res.status(404).json({ message: 'Media not found.' })
    const cleanups = []
    if (media.imagePublicId) cleanups.push(cloudinary.uploader.destroy(media.imagePublicId, { resource_type: 'image' }))
    if (media.videoPublicId) cleanups.push(cloudinary.uploader.destroy(media.videoPublicId, { resource_type: 'video' }))
    await Promise.all(cleanups)
    await media.deleteOne()
    res.json({ message: 'Media deleted.' })
  } catch (error) {
    next(error)
  }
}
