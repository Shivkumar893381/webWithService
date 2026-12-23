import { Router } from 'express'
import multer from 'multer'
import { adminAuth } from '../middleware/adminAuth.js'
import {
  createMedia,
  deleteMedia,
  handleVideoUpload,
  listMedia,
  updateMedia,
  uploadMediaImage,
  uploadMediaVideo,
} from '../controllers/mediaController.js'

const router = Router()
const imageUpload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, callback) => {
    if (['image/jpeg', 'image/png', 'image/webp', 'image/gif'].includes(file.mimetype)) return callback(null, true)
    callback(new Error('Upload a JPG, PNG, WEBP or GIF image.'))
  },
})

function handleImageUpload(req, res, next) {
  imageUpload.single('image')(req, res, (error) => {
    if (!error) return next()
    const status = error instanceof multer.MulterError && error.code === 'LIMIT_FILE_SIZE' ? 413 : 400
    return res.status(status).json({ message: error.message })
  })
}

router.get('/', listMedia)
router.get('/admin', adminAuth, listMedia)
router.post('/upload', adminAuth, handleImageUpload, uploadMediaImage)
router.post('/upload-video', adminAuth, handleVideoUpload, uploadMediaVideo)
router.post('/', adminAuth, createMedia)
router.put('/:id', adminAuth, updateMedia)
router.delete('/:id', adminAuth, deleteMedia)

export default router
