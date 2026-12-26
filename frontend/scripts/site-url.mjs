// VITE_SITE_URL, otherwise the address Vercel / Render give automatically
export function resolveSiteUrl(env) {
  const vercel = process.env.VERCEL_PROJECT_PRODUCTION_URL
  return env.VITE_SITE_URL || (vercel ? `https://${vercel}` : process.env.RENDER_EXTERNAL_URL || '')
}
