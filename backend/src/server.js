import './config/env.js'
import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import { rateLimit } from 'express-rate-limit'
import Media from './models/Media.js'
import { connectDB } from './config/db.js'
import enquiryRoutes from './routes/enquiryRoutes.js'
import authRoutes from './routes/authRoutes.js'
import themeRoutes from './routes/themeRoutes.js'
import mediaRoutes from './routes/mediaRoutes.js'
import { notFound, errorHandler } from './middleware/errorHandler.js'

if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32) {
  console.error('Server startup failed: JWT_SECRET must be set in backend/.env and be at least 32 characters long.')
  process.exit(1)
}
if (!process.env.ADMIN_EMAIL) {
  console.error('Server startup failed: ADMIN_EMAIL must be set in backend/.env.')
  process.exit(1)
}

if (!process.env.ADMIN_PASSWORD || process.env.ADMIN_PASSWORD.length < 8) {
  console.error('Server startup failed: ADMIN_PASSWORD must be set and be at least 8 characters long.')
  process.exit(1)
}

const app = express()
const PORT = process.env.PORT || 5001
const allowedOrigins = (process.env.CLIENT_URL || 'http://localhost:5173')
  .split(',')
  .map((x) => x.trim().replace(/\/+$/, ''))
  .filter(Boolean)

// Needed when deployed behind a reverse proxy / platform (Render, Railway, Nginx...)
// so rate limiting sees the real visitor IP. Set TRUST_PROXY=0 to disable for direct hosting.
app.set('trust proxy', process.env.TRUST_PROXY === '0' ? false : 1)

app.use(helmet())
app.use(
  cors({
    origin: (origin, callback) => {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      console.warn(`CORS blocked ${origin}. Add this exact URL to CLIENT_URL.`)
      const err = new Error('Origin not allowed by CORS')
      err.status = 403
      return callback(err)
    },
  }),
)
app.use(express.json({ limit: '20kb' }))
app.use(
  '/api',
  rateLimit({ windowMs: 15 * 60 * 1000, limit: 200, standardHeaders: 'draft-8', legacyHeaders: false }),
)
app.get('/api/health', (req, res) => res.json({ status: 'ok', message: 'webWithService API is running.' }))
app.use('/api/enquiries', enquiryRoutes)
app.use('/api/auth', authRoutes)
app.use('/api/themes', themeRoutes)
app.use('/api/media', mediaRoutes)
app.use(notFound)
app.use(errorHandler)

connectDB()
  .then(async () => {
    // Rebuilds media indexes after placement schema changes.
    await Media.syncIndexes()
    const server = app.listen(PORT, () => {
      console.log(`API running on port ${PORT}`)
      console.log(`Allowed frontend origins: ${allowedOrigins.join(', ')}`)
    })
    server.requestTimeout = 2 * 60 * 60 * 1000
  })
  .catch((err) => {
    console.error('Server startup failed:', err.message)
    process.exit(1)
  })
