import { BRAND } from './site'

export const SITE_URL = (import.meta.env.VITE_SITE_URL || BRAND.defaultSiteUrl).replace(/\/+$/, '')
export const API = import.meta.env.VITE_API_URL || 'http://localhost:5001/api'
