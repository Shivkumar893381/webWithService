// Loads .env and cleans values. Hosting dashboards keep pasted quotes/spaces as part of the value.
import 'dotenv/config'

const KEYS = ['MONGO_URI', 'JWT_SECRET', 'ADMIN_EMAIL', 'ADMIN_PASSWORD', 'CLIENT_URL',
  'CLOUDINARY_CLOUD_NAME', 'CLOUDINARY_API_KEY', 'CLOUDINARY_API_SECRET']
for (const key of KEYS) {
  if (process.env[key]) process.env[key] = process.env[key].trim().replace(/^(["'])(.*)\1$/, '$2').trim()
}
