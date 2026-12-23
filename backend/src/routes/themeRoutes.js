import { Router } from 'express'
import multer from 'multer'
import { adminAuth } from '../middleware/adminAuth.js'
import { createTheme, deleteTheme, listThemes, updateTheme, uploadThemeImage } from '../controllers/themeController.js'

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

router.get('/', listThemes)
router.get('/admin', adminAuth, listThemes)
router.post('/upload', adminAuth, handleImageUpload, uploadThemeImage)
router.post('/', adminAuth, createTheme)
router.put('/:id', adminAuth, updateTheme)
router.delete('/:id', adminAuth, deleteTheme)
export default router
