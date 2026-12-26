import { defineConfig, loadEnv } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { resolveSiteUrl } from './scripts/site-url.mjs'

export default defineConfig(({ mode }) => {
  const siteUrl = resolveSiteUrl(loadEnv(mode, process.cwd(), 'VITE_'))
  if (siteUrl) process.env.VITE_SITE_URL = siteUrl
  return { plugins: [react(), tailwindcss()] }
})
