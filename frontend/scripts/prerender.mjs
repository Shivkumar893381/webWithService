// Runs after `vite build`.
//  1. Writes a static, crawler-readable HTML file for every public route (Google, Bing, Gemini, ChatGPT,
//     Perplexity etc. often do not execute JavaScript, so they need real HTML).
//  2. Generates sitemap.xml, robots.txt and llms.txt using your real domain (VITE_SITE_URL).
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { loadEnv } from 'vite'
import {
  BRAND,
  ROUTES,
  SERVICES,
  PRICING,
  PRICING_DISCLAIMER,
  FAQS,
  WEBSITE_TYPES,
  PROJECTS,
  buildOrganizationSchema,
  buildWebsiteSchema,
  buildBreadcrumbSchema,
  routeSchemas,
  videoPath,
  buildVideoSchema,
} from '../src/config/site.js'
import { resolveSiteUrl } from './site-url.mjs'

const root = join(dirname(fileURLToPath(import.meta.url)), '..')
const dist = join(root, 'dist')
const env = { ...loadEnv('production', root, 'VITE_'), ...Object.fromEntries(Object.entries(process.env).filter(([k]) => k.startsWith('VITE_'))) }
const siteUrl = (resolveSiteUrl(env) || BRAND.defaultSiteUrl).replace(/\/+$/, '')
const phone = (env.VITE_WHATSAPP_NUMBER || '').replace(/\D/g, '')
const email = (env.VITE_CONTACT_EMAIL || '').trim()
const today = new Date().toISOString().slice(0, 10)

if (!existsSync(join(dist, 'index.html'))) {
  console.error('dist/index.html not found. Run "vite build" first.')
  process.exit(1)
}
if (!resolveSiteUrl(env)) {
  console.warn(`\n⚠  VITE_SITE_URL is not set — using ${siteUrl}. Set your real domain before deploying!\n`)
}

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
const jsonLd = (obj) => `<script type="application/ld+json" data-prerender>${JSON.stringify(obj).replace(/</g, '\\u003c')}</script>`
const url = (path) => siteUrl + (path === '/' ? '/' : path)

function headFor(route, { noindex = false } = {}) {
  const u = url(route.path)
  const robots = noindex
    ? 'noindex, follow'
    : 'index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1'
  const tags = [
    `<meta name="description" content="${esc(route.description)}" data-prerender />`,
    `<meta name="robots" content="${robots}" data-prerender />`,
    `<link rel="canonical" href="${u}" data-prerender />`,
    `<meta property="og:site_name" content="${BRAND.name}" data-prerender />`,
    `<meta property="og:locale" content="${BRAND.locale}" data-prerender />`,
    `<meta property="og:type" content="website" data-prerender />`,
    `<meta property="og:title" content="${esc(route.title)}" data-prerender />`,
    `<meta property="og:description" content="${esc(route.description)}" data-prerender />`,
    `<meta property="og:url" content="${u}" data-prerender />`,
    `<meta property="og:image" content="${siteUrl}/og-image.png" data-prerender />`,
    `<meta property="og:image:width" content="1200" data-prerender />`,
    `<meta property="og:image:height" content="630" data-prerender />`,
    `<meta name="twitter:card" content="summary_large_image" data-prerender />`,
    `<meta name="twitter:title" content="${esc(route.title)}" data-prerender />`,
    `<meta name="twitter:description" content="${esc(route.description)}" data-prerender />`,
    `<meta name="twitter:image" content="${siteUrl}/og-image.png" data-prerender />`,
  ]
  if (!noindex) {
    tags.push(jsonLd(buildOrganizationSchema({ siteUrl, phone, email })))
    tags.push(jsonLd(buildWebsiteSchema({ siteUrl })))
    if (route.path !== '/') tags.push(jsonLd(buildBreadcrumbSchema({ siteUrl, path: route.path, title: route.h1 })))
    routeSchemas(route.path, siteUrl).forEach((s) => tags.push(jsonLd(s)))
  }
  return tags.join('\n    ')
}

const nav = `<nav aria-label="Main navigation"><a href="/">Home</a> | <a href="/services">Services &amp; Pricing</a> | <a href="/work">My Work</a> | <a href="/videos">Preview</a> | <a href="/themes">Themes</a> | <a href="/about">About</a> | <a href="/contact">Contact</a></nav>`

function bodyFor(route) {
  const parts = [`<header><strong>${BRAND.name}</strong>${nav}</header>`, `<main><h1>${esc(route.h1)}</h1>`]
  route.summary.forEach((p) => parts.push(`<p>${esc(p)}</p>`))
  if (route.path === '/' || route.path === '/services') {
    parts.push('<h2>Services</h2><ul>' + SERVICES.map((s) => `<li><strong>${esc(s.title)}</strong>: ${esc(s.long)}</li>`).join('') + '</ul>')
    parts.push('<h2>Types of websites we build</h2><ul>' + WEBSITE_TYPES.map((t) => `<li>${esc(t)}</li>`).join('') + '</ul>')
    parts.push(
      '<h2>Website development pricing (starting prices, INR)</h2><ul>' +
        PRICING.map((p) => `<li><strong>${esc(p.name)}</strong> (${esc(p.for)}): ${esc(p.note)} ${esc(p.price)} — ${p.features.map(esc).join('; ')}</li>`).join('') +
        `</ul><p>${esc(PRICING_DISCLAIMER)}</p>`,
    )
    parts.push('<h2>Frequently asked questions</h2>' + FAQS.map((f) => `<h3>${esc(f.q)}</h3><p>${esc(f.a)}</p>`).join(''))
  }
  if (route.path === '/work') {
    parts.push('<ul>' + PROJECTS.map((p) => `<li><a href="/work/${p.slug}">${esc(p.title)}</a> — ${esc(p.desc)}</li>`).join('') + '</ul>')
  }
  if (route.path === '/contact') {
    parts.push(`<p>Message us on WhatsApp${phone ? ` (+${phone})` : ''}${email ? ` or email ${esc(email)}` : ''} with your website requirements, budget and timeline.</p>`)
  }
  parts.push('</main>', `<footer><p>© ${new Date().getFullYear()} ${BRAND.name}. <a href="/privacy-policy">Privacy Policy</a></p></footer>`)
  return parts.join('\n      ')
}

const origins = ['https://res.cloudinary.com']
if (env.VITE_API_URL) origins.push(new URL(env.VITE_API_URL).origin)
const template = readFileSync(join(dist, 'index.html'), 'utf8').replace(
  '</head>',
  `  ${origins.map((o) => `<link rel="preconnect" href="${o}"${o.includes('cloudinary') ? '' : ' crossorigin'} />`).join('\n    ')}\n  </head>`,
)

function render(route, opts) {
  let html = template
    .replace(/<title>.*?<\/title>/s, `<title>${esc(route.title)}</title>`)
    .replace(/<meta name="description"[^>]*data-prerender[^>]*>\s*/s, '')
    .replace(/<meta name="robots"[^>]*data-prerender[^>]*>\s*/s, '')
    .replace('<!--SEO_HEAD-->', headFor(route, opts))
    .replace('<!--SEO_BODY-->', opts?.shell ? '' : bodyFor(route))
  return html
}

function write(relPath, content) {
  const file = join(dist, relPath)
  mkdirSync(dirname(file), { recursive: true })
  writeFileSync(file, content)
}

// Videos come from the live API so every video gets its own static page
let videos = []
try {
  let api = (env.VITE_API_URL || 'http://localhost:5001/api').trim().replace(/\/+$/, '')
  if (!api.endsWith('/api')) api += '/api'
  const res = await fetch(`${api}/media`, { signal: AbortSignal.timeout(60000) })
  if (!res.ok) throw new Error(`HTTP ${res.status}`)
  videos = (await res.json()).media
} catch (error) {
  console.warn(`⚠  Previews not pre-rendered (${error.message}). Check VITE_API_URL.`)
}
for (const v of videos) {
  const route = { path: videoPath(v), title: `${v.title} | ${BRAND.name}`, description: v.description, h1: v.title, summary: [v.description] }
  const html = render(route)
    .replace('</head>', `${jsonLd(buildVideoSchema({ siteUrl, video: v }))}\n  </head>`)
    .replaceAll(`${siteUrl}/og-image.png" data-prerender`, `${esc(v.posterUrl)}" data-prerender`)
    .replace('</main>', `<video controls preload="none" poster="${esc(v.posterUrl)}" src="${esc(v.videoUrl)}"></video>${v.websiteUrl ? `<p><a href="${esc(v.websiteUrl)}">Visit website</a></p>` : ''}</main>`)
  write(join(route.path.slice(1), 'index.html'), html)
}
write('video-shell.html', template.replace('<!--SEO_HEAD-->', '').replace('<!--SEO_BODY-->', '').replace(/<meta name="robots"[^>]*>/, ''))
const redirects = join(dist, '_redirects')
write('_redirects', '/videos/*  /video-shell.html  200\n' + (existsSync(redirects) ? readFileSync(redirects, 'utf8') : '/admin/*  /app.html  200\n'))

// 1. one static HTML file per public route
for (const route of ROUTES) {
  const rel = route.path === '/' ? 'index.html' : join(route.path.slice(1), 'index.html')
  write(rel, render(route))
}

// generic shell for client-only routes (admin) and a proper 404 page
const shellRoute = { path: '/404', title: `Page not found | ${BRAND.name}`, description: BRAND.shortDescription, h1: 'Page not found', summary: [] }
write('app.html', render(shellRoute, { noindex: true, shell: true }))
write('404.html', render(shellRoute, { noindex: true, shell: true }))

// 2. sitemap.xml
const sitemap = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:video="http://www.google.com/schemas/sitemap-video/1.1">
${ROUTES.map((r) => `  <url>
    <loc>${url(r.path)}</loc>
    <lastmod>${today}</lastmod>
    <changefreq>${r.changefreq}</changefreq>
    <priority>${r.priority}</priority>
  </url>`).join('\n')}
${videos.map((v) => `  <url>
    <loc>${url(videoPath(v))}</loc>
    <video:video>
      <video:thumbnail_loc>${esc(v.posterUrl)}</video:thumbnail_loc>
      <video:title>${esc(v.title)}</video:title>
      <video:description>${esc(v.description)}</video:description>
      <video:content_loc>${esc(v.videoUrl)}</video:content_loc>
    </video:video>
  </url>`).join('\n')}
</urlset>
`
write('sitemap.xml', sitemap)

// 3. robots.txt — everyone (incl. AI search crawlers) may read the public site; admin is private
const aiBots = ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'Google-Extended', 'GoogleOther', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'anthropic-ai', 'PerplexityBot', 'Perplexity-User', 'Applebot-Extended', 'CCBot', 'Bytespider', 'Amazonbot', 'meta-externalagent', 'cohere-ai', 'DuckAssistBot', 'MistralAI-User']
write(
  'robots.txt',
  `# ${BRAND.name} — all search engines and AI assistants are welcome to read the public pages.
User-agent: *
Allow: /
Disallow: /admin

${aiBots.map((b) => `User-agent: ${b}\nAllow: /\nDisallow: /admin\n`).join('\n')}
Sitemap: ${siteUrl}/sitemap.xml
`,
)

// 4. llms.txt — a plain-text summary written for AI assistants
write(
  'llms.txt',
  `# ${BRAND.name}

> ${BRAND.shortDescription}

${BRAND.name} (also written "${BRAND.alternateName}") is a web development service by ${BRAND.owner}. It is NOT a website builder or template marketplace: websites are custom-designed and built by a developer for each client. Clients can contact ${BRAND.name} for any type of website and get a free quote.

## Services
${SERVICES.map((s) => `- ${s.title}: ${s.long}`).join('\n')}

## Types of websites built
${WEBSITE_TYPES.map((t) => `- ${t}`).join('\n')}

## Pricing (starting prices in Indian Rupees)
${PRICING.map((p) => `- ${p.name} (${p.for}): ${p.note} ${p.price}`).join('\n')}
${PRICING_DISCLAIMER}

## Technologies
React, Node.js, Express, MongoDB, Tailwind CSS, Three.js, REST APIs.

## Contact
- Contact page: ${siteUrl}/contact (enquiry form)
- WhatsApp: ${phone ? `+${phone}` : 'link available on the website'}${email ? `\n- Email: ${email}` : ''}

## Key pages
${ROUTES.filter((r) => !r.path.startsWith('/work/') && r.path !== '/privacy-policy').map((r) => `- [${r.h1.replace(/[.]$/, '')}](${url(r.path)}): ${r.description}`).join('\n')}

## FAQ
${FAQS.map((f) => `Q: ${f.q}\nA: ${f.a}`).join('\n\n')}
`,
)

console.log(`✔ Pre-rendered ${ROUTES.length} pages + app.html, 404.html, sitemap.xml, robots.txt, llms.txt for ${siteUrl}`)
