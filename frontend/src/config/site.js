// =====================================================================
//  webWithService — single source of truth for brand, SEO, pricing & FAQ
//  Yahan se hi website, sitemap.xml, robots.txt, llms.txt aur
//  pre-rendered HTML (Google/AI crawlers ke liye) sab generate hote hain.
//  Pure ESM: koi import.meta / window use nahi hota, taaki Node bhi import kar sake.
// =====================================================================

export const BRAND = {
  name: 'webWithService',
  alternateName: 'Web With Service',
  owner: 'Shiv',
  tagline: 'Website development for every business, at a price that fits.',
  shortDescription:
    'webWithService is a web development service by Shiv, a full-stack developer (React, Node.js, MongoDB). We build business websites, e-commerce stores, portfolio sites, landing pages, 3D/interactive websites and custom web applications for clients in India and worldwide.',
  defaultSiteUrl: 'https://webwithshiv.com', // override with VITE_SITE_URL at build time
  locale: 'en_IN',
  country: 'IN',
}

// ---------------------------------------------------------------------
//  PRICING — apni marzi ke hisaab se yahin edit karo ("Starting from", INR)
// ---------------------------------------------------------------------
export const PRICING = [
  {
    name: 'Starter',
    for: 'Portfolio, personal brand & landing page',
    price: '₹4,999',
    note: 'Starting from',
    features: [
      'Up to 3 pages / one-page landing site',
      'Mobile-friendly responsive design',
      'WhatsApp & contact button',
      'Basic on-page SEO setup',
      'Delivery in about 5–7 days',
    ],
  },
  {
    name: 'Business',
    for: 'Company, shop, clinic, coaching & service websites',
    price: '₹9,999',
    note: 'Starting from',
    popular: true,
    features: [
      'Up to 8 pages with custom design',
      'Enquiry form saved to a database',
      'Google-friendly SEO + sitemap + schema',
      'Fast loading & speed optimisation',
      'Free launch support and handover',
    ],
  },
  {
    name: 'E-commerce',
    for: 'Online stores & product catalogues',
    price: '₹24,999',
    note: 'Starting from',
    features: [
      'Product pages, categories, cart & checkout flow',
      'Payment gateway integration (e.g. Razorpay)',
      'Admin panel to manage products and orders',
      'SEO-ready product pages',
      'Training on how to manage the store',
    ],
  },
  {
    name: 'Custom Web App',
    for: 'Full-stack apps, dashboards, 3D & interactive sites',
    price: 'Custom quote',
    note: 'Based on your requirements',
    features: [
      'React + Node.js + MongoDB full-stack build',
      'Login, dashboards, APIs & integrations',
      '3D / virtual try-on / interactive experiences',
      'Scalable, maintainable code',
      'Milestone-based delivery',
    ],
  },
]

export const PRICING_DISCLAIMER =
  'Prices are starting estimates in Indian Rupees. The final price depends on the number of pages, features and timeline — share your requirements for a free, no-obligation quote.'

// ---------------------------------------------------------------------
//  SERVICES
// ---------------------------------------------------------------------
export const SERVICES = [
  {
    icon: '✦',
    title: 'Custom Website Development',
    desc: 'Modern, fast and responsive websites designed around your brand, your customers and your business goals.',
    long: 'Hand-coded React websites that load fast, look great on every device and are structured so Google and AI search tools can understand them.',
  },
  {
    icon: '▦',
    title: 'E-commerce Website Development',
    desc: 'Online stores with product pages, cart, checkout and payment integration so you can start selling online.',
    long: 'From a small catalogue to a growing store: product management, orders, payment gateway integration and SEO-friendly product pages.',
  },
  {
    icon: '⌘',
    title: 'Full-Stack Web Applications',
    desc: 'Frontend, backend, APIs, login and database functionality built together as one complete solution.',
    long: 'Custom dashboards, booking systems, CRMs, admin panels and SaaS-style tools built with React, Node.js, Express and MongoDB.',
  },
  {
    icon: '◈',
    title: '3D & Interactive Websites',
    desc: 'Engaging product experiences, 3D interfaces and virtual try-on concepts that make your brand stand out.',
    long: 'Three.js based 3D viewers, AR-style virtual try-on and interactive product demos that increase engagement.',
  },
  {
    icon: '↗',
    title: 'Business & Portfolio Websites',
    desc: 'A professional online presence for freelancers, creators, shops, clinics, coaches and growing businesses.',
    long: 'Clear messaging, trust-building design and easy enquiry options so visitors turn into customers.',
  },
  {
    icon: '⚙',
    title: 'Website Redesign & Speed Optimisation',
    desc: 'Improve an existing website’s design, usability, mobile experience, speed and search visibility.',
    long: 'Is your current website slow, outdated or not showing on Google? We redesign and optimise it without losing your content.',
  },
  {
    icon: '⌕',
    title: 'SEO & Website Optimisation',
    desc: 'Technical SEO, schema markup, sitemaps and content structure so Google and AI assistants understand your site.',
    long: 'Meta tags, structured data, sitemap, robots, Core Web Vitals and AI-search (GEO) friendly content structure.',
  },
]

export const WEBSITE_TYPES = [
  'Business website',
  'E-commerce / online store',
  'Portfolio website',
  'Landing page',
  'Restaurant & cafe website',
  'Doctor / clinic website',
  'Education & coaching website',
  'Real estate website',
  'Photographer / creator website',
  'Startup & SaaS website',
  'Booking & appointment website',
  'Custom web application',
]

export const TECHNOLOGIES = [
  'React.js',
  'JavaScript',
  'Node.js',
  'Express.js',
  'MongoDB',
  'Tailwind CSS',
  'Three.js',
  'REST APIs',
  'Git & GitHub',
]

// ---------------------------------------------------------------------
//  PROJECTS
// ---------------------------------------------------------------------
export const PROJECTS = [
  {
    slug: '3d-virtual-try-on',
    title: '3D Virtual Try-On Experience',
    category: '3D / Interactive Web',
    desc: 'An interactive shopping experience where visitors can virtually try sunglasses and earrings using their web camera, inspired by social AR filters.',
    tags: ['React', 'Three.js', '3D', 'Web Camera'],
    mediaPlacement: 'project:3d-virtual-try-on',
    featured: true,
  },
  {
    slug: 'ai-memory-companion',
    title: 'AI Memory Companion for Older Adults',
    category: 'AI / Senior Wellness',
    desc: 'An accessible AI-powered experience for older adults that supports memory practice with simple activities and suggests personalized games based on their interests.',
    tags: ['AI', 'Memory Games', 'Accessibility'],
    mediaPlacement: 'project:ai-memory-companion',
  },
  {
    slug: 'ecommerce-store',
    title: 'Modern E-commerce Store',
    category: 'E-commerce',
    desc: 'A clean product discovery and shopping experience designed for modern retail brands, with a fast storefront and easy product management.',
    tags: ['React', 'Node.js', 'MongoDB'],
    mediaPlacement: 'project:ecommerce-store',
  },
  {
    slug: 'business-website',
    title: 'Business Website',
    category: 'Business Website',
    desc: 'A responsive, SEO-friendly business website focused on clear messaging, trust and customer enquiries.',
    tags: ['React', 'Tailwind CSS', 'SEO'],
    mediaPlacement: 'project:business-website',
  },
]

// ---------------------------------------------------------------------
//  FAQ  (visible on the site + FAQPage schema for Google / AI answers)
// ---------------------------------------------------------------------
export const FAQS = [
  {
    q: 'What is webWithService?',
    a: 'webWithService is a web development service run by Shiv, a full-stack developer. We design and build business websites, e-commerce stores, portfolio websites, landing pages, 3D/interactive websites and custom web applications for clients in India and around the world.',
  },
  {
    q: 'How much does a website cost?',
    a: 'A simple portfolio or landing page starts from ₹4,999, a business website from ₹9,999 and an e-commerce store from ₹24,999. Custom web applications are quoted based on requirements. Share your idea and you will get a clear quote with no hidden charges.',
  },
  {
    q: 'What types of websites can you build?',
    a: 'Any type: business websites, online stores, portfolios, landing pages, restaurant, clinic, coaching, real estate and photography websites, booking systems, dashboards, startup/SaaS sites and custom full-stack web applications.',
  },
  {
    q: 'How long does it take to build a website?',
    a: 'A landing page or portfolio usually takes 5–7 days, a business website 1–2 weeks, and e-commerce or custom applications 3–8 weeks depending on features. You get a clear timeline before we start.',
  },
  {
    q: 'Will my website show up on Google?',
    a: 'Every website is built SEO-ready: proper titles and descriptions, clean headings, sitemap, robots.txt, structured data (schema), fast loading and mobile-friendly design. We also structure content so AI assistants like Gemini and ChatGPT can understand what your business does.',
  },
  {
    q: 'Will my website work on mobile phones?',
    a: 'Yes. Every website is fully responsive and tested on mobile, tablet and desktop screens.',
  },
  {
    q: 'Can you redesign or fix my existing website?',
    a: 'Yes. We can redesign an old website, improve its speed, fix bugs and improve its search visibility while keeping your existing content.',
  },
  {
    q: 'Do you provide support after the website goes live?',
    a: 'Yes. Launch support and handover are included, and ongoing maintenance, updates and changes are available on request.',
  },
  {
    q: 'How can I contact you or start a project?',
    a: 'Message on WhatsApp or fill in the enquiry form on the contact page with a few details about your project. You will get a reply with the next steps and a quote.',
  },
]

// ---------------------------------------------------------------------
//  SEO per route — used by <Meta/>, the prerender script and sitemap
// ---------------------------------------------------------------------
export const ROUTES = [
  {
    path: '/',
    title: 'webWithService | Website Development for Business, E-commerce & Web Apps',
    description:
      'webWithService builds fast, SEO-ready business websites, e-commerce stores, portfolios and custom web apps at affordable prices. Starting from ₹4,999. Get a free quote today.',
    h1: 'Professional website development for every business — at a price that fits.',
    priority: '1.0',
    changefreq: 'weekly',
    summary: [
      BRAND.shortDescription,
      'Services: custom website development, e-commerce websites, full-stack web applications, 3D and interactive websites, business and portfolio websites, website redesign and SEO optimisation.',
      'Pricing starts from ₹4,999 for portfolio and landing pages, ₹9,999 for business websites and ₹24,999 for e-commerce stores. Contact on WhatsApp or via the enquiry form for a free quote.',
    ],
  },
  {
    path: '/services',
    title: 'Web Development Services & Pricing | webWithService',
    description:
      'Custom websites, e-commerce stores, full-stack web apps, 3D websites, redesign and SEO services with clear starting prices. Tell webWithService what you need and get a free quote.',
    h1: 'Website development services for every type of business.',
    priority: '0.9',
    changefreq: 'monthly',
    summary: [
      'webWithService offers custom website development, e-commerce website development, full-stack web applications, 3D and interactive websites, business and portfolio websites, website redesign and speed optimisation, and SEO.',
      'Website types: business websites, online stores, portfolios, landing pages, restaurant, clinic, coaching, real estate and photography websites, booking systems and custom web apps.',
    ],
  },
  {
    path: '/work',
    title: 'Portfolio: Websites, E-commerce & 3D Projects | webWithService',
    description:
      'Explore web projects by webWithService: a 3D virtual try-on experience, a modern e-commerce store and a responsive business website built with React, Node.js and MongoDB.',
    h1: 'Selected work & experiments.',
    priority: '0.8',
    changefreq: 'monthly',
    summary: [
      'Projects by webWithService include a 3D virtual try-on experience (React, Three.js), a modern e-commerce store (React, Node.js, MongoDB) and a responsive SEO-friendly business website (React, Tailwind CSS).',
    ],
  },
  {
    path: '/themes',
    title: 'Website Themes & Ready Designs | webWithService',
    description:
      'Browse ready-to-preview website themes and designs from webWithService for business, e-commerce, portfolio and landing pages. Pick a design and launch faster.',
    h1: 'Website themes, made for your next idea.',
    priority: '0.7',
    changefreq: 'weekly',
    summary: ['Browse website themes and ready-to-preview designs for business, e-commerce, portfolio and landing pages.'],
  },
  {
    path: '/about',
    title: 'About Shiv — Full-Stack Web Developer | webWithService',
    description:
      'Meet Shiv, the full-stack web developer behind webWithService. React, Node.js and MongoDB websites built with clear communication, honest pricing and reliable delivery.',
    h1: 'A developer focused on useful digital experiences.',
    priority: '0.6',
    changefreq: 'monthly',
    summary: [
      'Shiv is a full-stack web developer who runs webWithService. He builds modern, responsive and SEO-friendly websites and web applications using React, Node.js, Express, MongoDB and Tailwind CSS.',
    ],
  },
  {
    path: '/contact',
    title: 'Contact & Get a Free Website Quote | webWithService',
    description:
      'Need a website? Contact webWithService on WhatsApp or send an enquiry with your requirements, budget and timeline and get a free quote for any type of website.',
    h1: 'Tell me what you’re planning.',
    priority: '0.9',
    changefreq: 'yearly',
    summary: [
      'Contact webWithService on WhatsApp or use the enquiry form to share your project type, budget and timeline. You will receive a reply with the next steps and a free quote.',
    ],
  },
  {
    path: '/privacy-policy',
    title: 'Privacy Policy | webWithService',
    description: 'How webWithService collects, uses and protects the information you submit through this website.',
    h1: 'Privacy policy',
    priority: '0.2',
    changefreq: 'yearly',
    summary: ['How information submitted through the webWithService website is collected, used and protected.'],
  },
  {
    path: '/videos',
    title: 'Website Previews & Project Walkthroughs | webWithService',
    description: 'Explore previews of websites, e-commerce stores and web apps built by webWithService, and visit the live sites.',
    h1: 'Website and project previews',
    priority: '0.8',
    changefreq: 'weekly',
    summary: ['Website and web application previews by webWithService.'],
  },
  ...PROJECTS.map((p) => ({
    path: `/work/${p.slug}`,
    title: `${p.title} — Case Study | webWithService`,
    description: p.desc,
    h1: p.title,
    priority: '0.6',
    changefreq: 'monthly',
    summary: [p.desc, `Technologies: ${p.tags.join(', ')}.`],
  })),
]

export function getRoute(path) {
  return ROUTES.find((r) => r.path === path)
}

// ---------------------------------------------------------------------
//  Structured data (JSON-LD)
// ---------------------------------------------------------------------
export function buildOrganizationSchema({ siteUrl, phone, email }) {
  const org = {
    '@context': 'https://schema.org',
    '@type': 'ProfessionalService',
    '@id': `${siteUrl}/#business`,
    name: BRAND.name,
    alternateName: BRAND.alternateName,
    url: siteUrl,
    logo: `${siteUrl}/icon-512.png`,
    image: `${siteUrl}/og-image.png`,
    description: BRAND.shortDescription,
    slogan: BRAND.tagline,
    priceRange: '₹₹',
    currenciesAccepted: 'INR',
    areaServed: [
      { '@type': 'Country', name: 'India' },
      { '@type': 'Place', name: 'Worldwide (remote)' },
    ],
    knowsAbout: [
      'Web development',
      'Website design',
      'E-commerce development',
      'React',
      'Node.js',
      'MongoDB',
      'Search engine optimization',
      'Three.js',
    ],
    founder: { '@type': 'Person', name: BRAND.owner, jobTitle: 'Full-Stack Web Developer' },
    makesOffer: SERVICES.map((s) => ({
      '@type': 'Offer',
      itemOffered: { '@type': 'Service', name: s.title, description: s.desc },
    })),
  }
  if (phone) org.telephone = `+${phone}`
  if (email) org.email = email
  return org
}

export function buildWebsiteSchema({ siteUrl }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'WebSite',
    '@id': `${siteUrl}/#website`,
    url: siteUrl,
    name: BRAND.name,
    alternateName: BRAND.alternateName,
    inLanguage: 'en-IN',
    publisher: { '@id': `${siteUrl}/#business` },
  }
}

export function buildFaqSchema() {
  return {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: FAQS.map((f) => ({
      '@type': 'Question',
      name: f.q,
      acceptedAnswer: { '@type': 'Answer', text: f.a },
    })),
  }
}

export function buildBreadcrumbSchema({ siteUrl, path, title }) {
  const items = [{ '@type': 'ListItem', position: 1, name: 'Home', item: siteUrl + '/' }]
  if (path !== '/') {
    const parts = path.split('/').filter(Boolean)
    if (parts[0] === 'work' && parts[1]) {
      items.push({ '@type': 'ListItem', position: 2, name: 'Work', item: `${siteUrl}/work` })
      items.push({ '@type': 'ListItem', position: 3, name: title, item: siteUrl + path })
    } else {
      items.push({ '@type': 'ListItem', position: 2, name: title, item: siteUrl + path })
    }
  }
  return { '@context': 'https://schema.org', '@type': 'BreadcrumbList', itemListElement: items }
}

export function buildServicesSchema({ siteUrl }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ItemList',
    name: `${BRAND.name} web development services`,
    itemListElement: SERVICES.map((s, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      item: { '@type': 'Service', name: s.title, description: s.long, provider: { '@id': `${siteUrl}/#business` } },
    })),
  }
}

export function buildProjectSchema({ siteUrl, project }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'CreativeWork',
    name: project.title,
    description: project.desc,
    url: `${siteUrl}/work/${project.slug}`,
    genre: project.category,
    keywords: project.tags.join(', '),
    creator: { '@id': `${siteUrl}/#business` },
  }
}

export function buildContactSchema({ siteUrl }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'ContactPage',
    name: `Contact ${BRAND.name}`,
    url: `${siteUrl}/contact`,
  }
}

// Extra JSON-LD that belongs to a given route (shared by React <Meta/> and the prerender script)
export function routeSchemas(path, siteUrl) {
  if (path === '/') return [buildFaqSchema()]
  if (path === '/services') return [buildServicesSchema({ siteUrl })]
  if (path === '/contact') return [buildContactSchema({ siteUrl })]
  if (path.startsWith('/work/')) {
    const project = PROJECTS.find((p) => `/work/${p.slug}` === path)
    return project ? [buildProjectSchema({ siteUrl, project })] : []
  }
  return []
}

// ---------------- Preview media ----------------
export const VIDEO_PLACEMENTS = [
  { value: 'hero', label: 'Home — Hero section (top)' },
  { value: 'showcase', label: 'Preview — Home page section' },
  { value: 'work', label: 'My Work — Project showcase' },
  ...PROJECTS.map((p) => ({ value: p.mediaPlacement, label: `Project — ${p.title}` })),
]

export function mediaPlacements(media) {
  return media.placements?.length ? media.placements : media.placement ? [media.placement] : []
}

export function videoPath(v) {
  const slug = v.title.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu, '-').replace(/^-|-$/g, '')
  return `/videos/${slug ? slug + '-' : ''}${v._id}`
}

export function buildVideoSchema({ siteUrl, video }) {
  return {
    '@context': 'https://schema.org',
    '@type': 'VideoObject',
    name: video.title,
    description: video.description,
    thumbnailUrl: [video.posterUrl],
    uploadDate: video.createdAt,
    contentUrl: video.videoUrl,
    url: siteUrl + videoPath(video),
    publisher: { '@id': `${siteUrl}/#business` },
  }
}
