import { BRAND } from './site'

const clean = (value) => (value || '').trim().replace(/\/+$/, '')

export const SITE_URL = clean(import.meta.env.VITE_SITE_URL) || BRAND.defaultSiteUrl
// "/api" is added if it was forgotten in the hosting dashboard
const api = clean(import.meta.env.VITE_API_URL) || 'http://localhost:5001/api'
export const API = api.endsWith('/api') ? api : `${api}/api`
// Digits only, with country code. Example: 919876543210
export const WHATSAPP_NUMBER = (import.meta.env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')
export const CONTACT_EMAIL = (import.meta.env.VITE_CONTACT_EMAIL || '').trim()

export function getWhatsAppLink(message = 'Hello! I would like to discuss a website project.') {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`
}
