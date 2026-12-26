import { lazy, Suspense, useContext, useEffect, useState } from 'react'
import { BrowserRouter, Routes, Route, Link, NavLink, useLocation, useParams } from 'react-router-dom'
import { Meta, Field } from './common'
import { readCache, writeCache } from './cache'
import { MediaContext, MediaProvider, Hero, Showcase, VideoGrid, ProjectCard, VideosPage, VideoPage, Slider } from './videos'
import { getWhatsAppLink, CONTACT_EMAIL } from './config/env'
import { SITE_URL, API } from './config/env'
import {
  BRAND, PRICING, PRICING_DISCLAIMER, SERVICES, WEBSITE_TYPES, PROJECTS, FAQS,
  getRoute, buildFaqSchema, buildServicesSchema, buildProjectSchema, buildContactSchema, mediaPlacements,
} from './config/site'

const Admin = lazy(() => import('./Admin'))
const CURRENT_YEAR = new Date().getFullYear()

function Brand() {
  return (
    <>
      web<span>With</span>Service
    </>
  )
}

function WhatsAppButton({
  message = 'Hello! I visited your website and would like to discuss a website project.',
  children = 'Chat on WhatsApp',
  className = '',
}) {
  return (
    <a className={className} href={getWhatsAppLink(message)} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  )
}

function Header() {
  const [open, setOpen] = useState(false)
  return (
    <header className="header">
      <div className="container nav-wrap">
        <Link to="/" className="brand" aria-label={`${BRAND.name} home`}>
          <Brand />
        </Link>
        <button
          className="menu-toggle"
          onClick={() => setOpen(!open)}
          aria-label="Toggle navigation"
          aria-expanded={open}
          aria-controls="main-nav"
        >
          ☰
        </button>
        <nav id="main-nav" aria-label="Main navigation" className={open ? 'nav-links open' : 'nav-links'} onClick={() => setOpen(false)}>
          <NavLink to="/" end>
            Home
          </NavLink>
          <NavLink to="/services">Services & Pricing</NavLink>
          <NavLink to="/work">My Work</NavLink>
          <NavLink to="/videos">Preview</NavLink>
          <NavLink to="/themes">Themes</NavLink>
          <NavLink to="/about">About</NavLink>
          <NavLink to="/contact">Contact</NavLink>
        </nav>
        <WhatsAppButton className="btn btn-green nav-cta">☏ WhatsApp</WhatsAppButton>
      </div>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Link to="/" className="brand">
            <Brand />
          </Link>
          <p>
            {BRAND.name} builds business websites, e-commerce stores, portfolios and custom web applications at
            honest prices for clients in India and worldwide.
          </p>
        </div>
        <div>
          <b>Explore</b>
          <Link to="/services">Services & Pricing</Link>
          <Link to="/work">Portfolio</Link>
          <Link to="/themes">Themes</Link>
          <Link to="/about">About</Link>
          <Link to="/contact">Contact</Link>
        </div>
        <div>
          <b>Get a free quote</b>
          <p>Need any type of website? Tell us your idea and budget — we’ll reply with the next steps.</p>
          <WhatsAppButton className="text-link">Message on WhatsApp ↗</WhatsAppButton>
          {CONTACT_EMAIL && (
            <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>
              {CONTACT_EMAIL}
            </a>
          )}
          <Link className="text-link" to="/contact">
            Send an enquiry ↗
          </Link>
        </div>
      </div>
      <div className="container copyright">
        <span>
          © {CURRENT_YEAR} {BRAND.name}. All rights reserved.
        </span>
        <Link to="/privacy-policy">Privacy Policy</Link>
      </div>
    </footer>
  )
}

function FloatingWhatsApp() {
  return (
    <WhatsAppButton className="whatsapp-float" message="Hello! I would like to discuss a website project.">
      <span>☏</span>
      <i>WhatsApp</i>
    </WhatsAppButton>
  )
}

function SectionTitle({ eyebrow, title, desc, center = false, as: Tag = 'h2' }) {
  return (
    <div className={`section-title ${center ? 'center' : ''}`}>
      <span className="eyebrow">{eyebrow}</span>
      <Tag>{title}</Tag>
      {desc && <p>{desc}</p>}
    </div>
  )
}

function PricingSection({ id = 'pricing' }) {
  return (
    <section className="section" id={id}>
      <div className="container">
        <SectionTitle
          eyebrow="PRICING"
          title="Website development packages for every budget"
          desc="Transparent starting prices with no hidden charges. Every website is mobile-friendly and SEO-ready."
          center
        />
        <div className="pricing-grid">
          {PRICING.map((plan) => (
            <article className={`price-card ${plan.popular ? 'popular' : ''}`} key={plan.name}>
              {plan.popular && <span className="popular-badge">Most popular</span>}
              <h3>{plan.name}</h3>
              <p className="price-for">{plan.for}</p>
              <div className="price-amount">
                <small>{plan.note}</small>
                <b>{plan.price}</b>
              </div>
              <ul className="check-list">
                {plan.features.map((f) => (
                  <li key={f}>{f}</li>
                ))}
              </ul>
              <Link
                to="/contact"
                className={`btn ${plan.popular ? 'btn-primary' : 'btn-light'} price-cta`}
              >
                Get a quote ↗
              </Link>
            </article>
          ))}
        </div>
        <p className="price-disclaimer">{PRICING_DISCLAIMER}</p>
      </div>
    </section>
  )
}

function FaqSection() {
  return (
    <section className="section section-soft" id="faq">
      <div className="container faq-wrap">
        <SectionTitle
          eyebrow="FAQ"
          title="Frequently asked questions"
          desc="Quick answers about website cost, timeline, SEO and support."
          center
        />
        <div className="faq-list">
          {FAQS.map((f) => (
            <details className="faq-item" key={f.q}>
              <summary>{f.q}</summary>
              <p>{f.a}</p>
            </details>
          ))}
        </div>
      </div>
    </section>
  )
}

function Home() {
  const route = getRoute('/')
  const media = useContext(MediaContext)
  return (
    <>
      <Meta path="/" schema={[buildFaqSchema()]} />
      <main>
        <Hero title={route.h1} videos={media.filter((v) => mediaPlacements(v).includes('hero'))} />
        <Showcase title="See our website previews in action" videos={media.filter((v) => mediaPlacements(v).includes('showcase'))} />
        <section className="section" id="about-brand">
          <div className="container intro-box">
            <h2>What is {BRAND.name}?</h2>
            <p>{BRAND.shortDescription}</p>
          </div>
        </section>
        <section className="section section-soft" id="services">
          <div className="container">
            <SectionTitle
              eyebrow="SERVICES"
              title="Everything you need to build online"
              desc="From a simple business website to a custom full-stack application — the right solution for your goal and budget."
            />
            <div className="service-grid">
              {SERVICES.slice(0, 6).map((s) => (
                <article className="service-card" key={s.title}>
                  <div className="service-icon" aria-hidden="true">
                    {s.icon}
                  </div>
                  <h3>{s.title}</h3>
                  <p>{s.desc}</p>
                  <Link to="/services" className="text-link">
                    Explore service ↗
                  </Link>
                </article>
              ))}
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container">
            <SectionTitle
              eyebrow="WEBSITE TYPES"
              title="We build websites for every kind of business"
              desc="Whatever your industry, you get a website designed to bring you customers."
              center
            />
            <ul className="tech-list type-list">
              {WEBSITE_TYPES.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>
        <PricingSection />
        <section className="section section-soft">
          <div className="container">
            <SectionTitle
              eyebrow="SELECTED WORK"
              title="A closer look at what we create"
              desc="Explore project concepts and development work across 3D, e-commerce and business websites."
            />
            <div className="project-grid">
              {PROJECTS.slice(0, 2).map((p) => (
              <ProjectCard key={p.slug} project={p} video={media.find((v) => mediaPlacements(v).includes(p.mediaPlacement))} />
              ))}
            </div>
            <div className="center-action">
              <Link to="/work" className="btn btn-light">
                View all projects ↗
              </Link>
            </div>
          </div>
        </section>
        <section className="section">
          <div className="container split-section">
            <div>
              <SectionTitle
                eyebrow="WHY WORK WITH US"
                title="Good websites are more than good looks."
                desc="We build websites that are easy to use, load fast, work on every device and support real business goals."
              />
              <ul className="check-list">
                <li>Clear communication from start to finish</li>
                <li>Responsive layouts for mobile, tablet and desktop</li>
                <li>Modern, maintainable code (React, Node.js, MongoDB)</li>
                <li>Google- and AI-search-friendly structure with schema markup</li>
                <li>Launch support and handover included</li>
              </ul>
              <Link to="/about" className="text-link">
                More about our approach ↗
              </Link>
            </div>
            <div className="process-card">
              <span className="eyebrow">A SIMPLE PROCESS</span>
              {[
                ['01', 'Discover', 'Understand your goals, audience, budget and requirements.'],
                ['02', 'Design', 'Plan a clear structure and visual direction.'],
                ['03', 'Develop', 'Build, test and refine your website with your feedback.'],
                ['04', 'Launch', 'Deploy your website, set up SEO basics and hand over the project.'],
              ].map(([n, t, d]) => (
                <div className="process-step" key={n}>
                  <b>{n}</b>
                  <div>
                    <h3>{t}</h3>
                    <p>{d}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
        <FaqSection />
        <CTA />
      </main>
    </>
  )
}

function CTA() {
  return (
    <section className="cta-section">
      <div className="container cta-box">
        <div>
          <span className="eyebrow">NEED A WEBSITE?</span>
          <h2>
            Let’s build something
            <br />
            great together.
          </h2>
          <p>Tell us about your idea and budget. You’ll get a reply with the next steps and a free quote.</p>
        </div>
        <div className="cta-actions">
          <Link className="btn btn-white" to="/contact">
            Get a free quote ↗
          </Link>
          <WhatsAppButton className="btn btn-outline-white">Chat on WhatsApp</WhatsAppButton>
        </div>
      </div>
    </section>
  )
}

function PageHero({ eyebrow, title, desc }) {
  return (
    <section className="page-hero">
      <div className="container">
        <span className="eyebrow">{eyebrow}</span>
        <h1>{title}</h1>
        <p>{desc}</p>
      </div>
    </section>
  )
}

function Services() {
  const route = getRoute('/services')
  return (
    <>
      <Meta path="/services" schema={[buildServicesSchema({ siteUrl: SITE_URL })]} />
      <PageHero
        eyebrow="SERVICES & PRICING"
        title={route.h1}
        desc="Flexible web development services designed around your goals, audience and budget — with clear starting prices."
      />
      <main>
        <section className="section">
          <div className="container service-grid">
            {SERVICES.map((s) => (
              <article className="service-card" key={s.title}>
                <div className="service-icon" aria-hidden="true">
                  {s.icon}
                </div>
                <h2>{s.title}</h2>
                <p>{s.long}</p>
                <Link to="/contact" className="text-link">
                  Discuss this service ↗
                </Link>
              </article>
            ))}
          </div>
        </section>
        <section className="section section-soft">
          <div className="container">
            <SectionTitle
              eyebrow="WEBSITE TYPES"
              title="Websites we build"
              desc="Don’t see your type of website? Just ask — if it can be built for the web, we can build it."
              center
            />
            <ul className="tech-list type-list">
              {WEBSITE_TYPES.map((t) => (
                <li key={t}>{t}</li>
              ))}
            </ul>
          </div>
        </section>
        <PricingSection id="pricing" />
        <FaqSection />
      </main>
      <CTA />
    </>
  )
}

function Work() {
  const route = getRoute('/work')
  const media = useContext(MediaContext)
  return (
    <>
      <Meta path="/work" />
      <PageHero
        eyebrow="PORTFOLIO"
        title={route.h1}
        desc="A collection of website projects, interactive experiences and ideas brought to life."
      />
      <main>
        <section className="section">
          <div className="container project-grid">
            {PROJECTS.map((p) => (
              <ProjectCard key={p.slug} project={p} video={media.find((v) => mediaPlacements(v).includes(p.mediaPlacement))} />
            ))}
          </div>
        </section>
        <Showcase title="Project previews" videos={media.filter((v) => mediaPlacements(v).includes('work'))} />
      </main>
      <CTA />
    </>
  )
}

function Themes() {
  const [themes, setThemes] = useState(() => readCache('themes'))
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetch(`${API}/themes`)
      .then(async (response) => {
        const data = await response.json()
        if (!response.ok) throw new Error(data.message || 'Could not load themes.')
        setThemes(data.themes)
        writeCache('themes', data.themes)
      })
      .catch((err) => setError(err.message || 'Could not load themes.'))
      .finally(() => setLoading(false))
  }, [])

  return (
    <>
      <Meta path="/themes" />
      <PageHero
        eyebrow="THEME COLLECTION"
        title={getRoute('/themes').h1}
        desc="Explore our collection of website designs. Each theme includes a visual preview and useful details."
      />
      <section className="section">
        <div className="container">
          {error && <div className="error-msg">{error}</div>}
          {loading && !themes.length ? (
            <p className="empty-state">Loading themes...</p>
          ) : themes.length ? (
            <div className="theme-grid">
              {themes.map((theme) => (
                <article className="theme-card" key={theme._id}>
                  <Slider images={theme.images?.length ? theme.images.map((i) => i.url) : [theme.imageUrl]} title={theme.title} />
                  <div className="theme-info">
                    <span className="eyebrow">{theme.category}</span>
                    <h2>{theme.title}</h2>
                    <p>{theme.description}</p>
                    {theme.tags?.length > 0 && (
                      <div className="tag-row">
                        {theme.tags.map((tag) => <span key={tag}>{tag}</span>)}
                      </div>
                    )}
                    {theme.previewUrl && (
                      <a className="text-link" href={theme.previewUrl} target="_blank" rel="noopener noreferrer">
                        Live preview ↗
                      </a>
                    )}
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <p className="empty-state">Themes are on the way. Please check back soon.</p>
          )}
        </div>
      </section>
      <CTA />
    </>
  )
}

function ProjectDetail() {
  const { slug } = useParams()
  const media = useContext(MediaContext)
  const project = PROJECTS.find((p) => p.slug === slug)
  if (!project) return <NotFound />
  const path = `/work/${slug}`
  return (
    <>
      <Meta path={path} schema={[buildProjectSchema({ siteUrl: SITE_URL, project })]} />
      <PageHero eyebrow={project.category} title={project.title} desc={project.desc} />
      <main>
        <section className="section">
          <div className="container detail-wrap">
            <VideoGrid videos={media.filter((v) => mediaPlacements(v).includes(project.mediaPlacement))} />
            <h2>Project overview</h2>
            <p>{project.desc}</p>
            <h3>Technologies & focus</h3>
            <div className="tag-row">
              {project.tags.map((t) => (
                <span key={t}>{t}</span>
              ))}
            </div>
            <div className="detail-cta">
              <Link to="/contact" className="btn btn-primary">
                Build something similar ↗
              </Link>
              <WhatsAppButton className="btn btn-green">Discuss on WhatsApp</WhatsAppButton>
            </div>
          </div>
        </section>
      </main>
    </>
  )
}
function About() {
  const route = getRoute('/about')
  return (
    <>
      <Meta path="/about" />
      <PageHero
        eyebrow="ABOUT"
        title={route.h1}
        desc="Shiv turns ideas into clean, responsive and functional websites with a focus on usability, speed and detail."
      />
      <main>
        <section className="section">
          <div className="container split-section">
            <div>
              <h2>Making the web work for your idea.</h2>
              <p className="body-copy">
                {BRAND.name} is run by Shiv, a full-stack web developer who enjoys building modern interfaces and
                complete web applications. The work combines thoughtful design, practical functionality and technologies
                such as React, Node.js, Express, MongoDB and Tailwind CSS.
              </p>
              <p className="body-copy">
                Whether you need a business website, an online store, a portfolio or a custom application, the goal is
                the same: build something that feels clear, loads fast, ranks well on Google and is easy for your
                customers to use — at a price that makes sense for your business.
              </p>
              <Link to="/contact" className="btn btn-primary">
                Let’s talk about your project ↗
              </Link>
            </div>
            <div className="about-highlight">
              <span>OUR APPROACH</span>
              <h3>
                Simple for visitors.
                <br />
                Powerful behind the scenes.
              </h3>
              <p>Honest pricing, good communication, clean interfaces and reliable functionality at every step.</p>
            </div>
          </div>
        </section>
      </main>
      <CTA />
    </>
  )
}

const initialForm = {
  name: '',
  email: '',
  phone: '',
  company: '',
  projectType: 'Business Website',
  budget: 'Not sure yet',
  timeline: 'Flexible',
  message: '',
  consent: false,
  website: '',
}

function Contact() {
  const [form, setForm] = useState(initialForm)

  const [state, setState] = useState('idle')
  const [error, setError] = useState('')
  const update = (e) =>
    setForm({ ...form, [e.target.name]: e.target.type === 'checkbox' ? e.target.checked : e.target.value })
  async function submit(e) {
    e.preventDefault()
    setState('loading')
    setError('')
    try {
      const res = await fetch(`${API}/enquiries`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(form),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.message || 'Could not submit your enquiry.')
      setState('success')
      setForm(initialForm)
    } catch (err) {
      setError(err.message + ' You can still contact us directly on WhatsApp.')
      setState('error')
    }
  }
  const msg = `Hello webWithService! I would like to discuss a website project.\nName: ${form.name}\nEmail: ${form.email}\nPhone: ${form.phone}\nProject: ${form.projectType}\nBudget: ${form.budget}\nTimeline: ${form.timeline}\nRequirements: ${form.message}`
  return (
    <>
      <Meta path="/contact" schema={[buildContactSchema({ siteUrl: SITE_URL })]} />
      <PageHero
        eyebrow="LET'S TALK"
        title="Tell us what you’re planning."
        desc="Share a few details about the website you need — or message us directly on WhatsApp. Any type of website, any budget."
      />
      <section className="section">
        <div className="container contact-layout">
          <div className="contact-aside">
            <h2>Let’s make it happen.</h2>
            <p>Fill in the form and we’ll review your requirements and reply with a free quote. Prefer messaging? WhatsApp is open too.</p>
            <WhatsAppButton
              message="Hello! I would like to discuss a website project. Please share the next steps."
              className="btn btn-green"
            >
              ☏ Message on WhatsApp
            </WhatsAppButton>
            <div className="contact-note">
              <b>What happens next?</b>
              <p>We review your requirements and contact you with the next steps and a quote, using the details you provide.</p>
              {CONTACT_EMAIL && (
                <p>
                  Email: <a className="text-link" href={`mailto:${CONTACT_EMAIL}`}>{CONTACT_EMAIL}</a>
                </p>
              )}
            </div>
          </div>
          <form className="contact-form" onSubmit={submit}>
            <div className="form-heading">
              <h2>Project enquiry</h2>
              <span>All fields marked * are required</span>
            </div>
            {state === 'success' && (
              <div className="success-msg">
                ✓ Your enquiry has been received. You can also send the same details on WhatsApp.
              </div>
            )}
            {error && <div className="error-msg">{error}</div>}
            <div className="form-grid">
              <Field label="Your name *">
                <input
                  name="name"
                  value={form.name}
                  onChange={update}
                  required
                  minLength="2"
                  placeholder="e.g. Rahul Sharma"
                />
              </Field>
              <Field label="Email address *">
                <input
                  type="email"
                  name="email"
                  value={form.email}
                  onChange={update}
                  required
                  placeholder="you@example.com"
                />
              </Field>
              <Field label="Phone / WhatsApp *">
                <input
                  name="phone"
                  value={form.phone}
                  onChange={update}
                  required
                  minLength="8"
                  placeholder="Your contact number"
                />
              </Field>
              <Field label="Company / brand">
                <input name="company" value={form.company} onChange={update} placeholder="Optional" />
              </Field>
              <Field label="What do you need? *">
                <select name="projectType" value={form.projectType} onChange={update}>
                  <option>Business Website</option>
                  <option>E-commerce Website</option>
                  <option>Full-Stack Web Application</option>
                  <option>Portfolio Website</option>
                  <option>3D / Interactive Website</option>
                  <option>Website Redesign</option>
                  <option>Other</option>
                </select>
              </Field>
              <Field label="Estimated budget">
                <select name="budget" value={form.budget} onChange={update}>
                  <option>Not sure yet</option>
                  <option>Under ₹5,000</option>
                  <option>₹5,000 – ₹10,000</option>
                  <option>₹10,000 – ₹25,000</option>
                  <option>₹25,000 – ₹50,000</option>
                  <option>₹50,000 – ₹1,00,000</option>
                  <option>Above ₹1,00,000</option>
                </select>
              </Field>
              <Field label="Expected timeline">
                <select name="timeline" value={form.timeline} onChange={update}>
                  <option>Flexible</option>
                  <option>Within 1–2 weeks</option>
                  <option>Within a month</option>
                  <option>1–3 months</option>
                  <option>Just exploring</option>
                </select>
              </Field>
              <div className="field full">
                <label htmlFor="message">Project details *</label>
                <textarea
                  id="message"
                  name="message"
                  value={form.message}
                  onChange={update}
                  required
                  minLength="10"
                  rows="5"
                  placeholder="Tell us about your idea, required features and goals..."
                />
              </div>
              <div aria-hidden="true" style={{ position: 'absolute', left: '-9999px', height: 0, overflow: 'hidden' }}>
                <label>
                  Website
                  <input
                    type="text"
                    name="website"
                    tabIndex={-1}
                    autoComplete="off"
                    value={form.website}
                    onChange={update}
                  />
                </label>
              </div>
              <label className="consent full">
                <input type="checkbox" name="consent" checked={form.consent} onChange={update} required /> I agree that
                you may contact me about this enquiry.
              </label>
              <div className="form-actions full">
                <button className="btn btn-primary" disabled={state === 'loading'}>
                  {state === 'loading' ? 'Submitting...' : 'Submit enquiry ↗'}
                </button>
                <a className="btn btn-green" href={getWhatsAppLink(msg)} target="_blank" rel="noreferrer">
                  Send on WhatsApp ↗
                </a>
              </div>
            </div>
            <p className="form-footnote">
              Submitting the form saves your enquiry to the website database. WhatsApp opens separately and requires you
              to press Send.
            </p>
          </form>
        </div>
      </section>
    </>
  )
}

function Privacy() {
  return (
    <>
      <Meta path="/privacy-policy" />
      <PageHero
        eyebrow="PRIVACY"
        title="Privacy policy"
        desc="How information submitted through this website is collected, used and protected."
      />
      <main>
        <section className="section">
          <div className="container prose">
            <h2>Information you provide</h2>
            <p>
              When you submit an enquiry, {BRAND.name} collects your name, email address, phone number, company (optional),
              project type, budget, timeline and the message you write. If you contact us on WhatsApp, the details you
              send in that chat are handled through WhatsApp under its own privacy policy.
            </p>
            <h2>How your information is used</h2>
            <p>
              Your information is used only to review your requirements, reply to your enquiry and send you a quote. We
              do not sell your personal information or share it with third parties for their marketing.
            </p>
            <h2>Storage and security</h2>
            <p>
              Enquiries are stored in a secured database that only the website owner can access. We keep enquiry data for
              as long as it is needed to respond to you and manage the project, and delete it on request.
            </p>
            <h2>Cookies and analytics</h2>
            <p>
              This website does not use advertising cookies. If analytics tools are added in the future, they will be
              used only to understand how the website is used and improve it.
            </p>
            <h2>Your rights</h2>
            <p>
              You can ask us to access, correct or delete the information you submitted at any time by contacting us
              through the <Link to="/contact">contact page</Link> or on WhatsApp.
            </p>
            <h2>Changes to this policy</h2>
            <p>This policy may be updated from time to time. The latest version is always available on this page.</p>
          </div>
        </section>
      </main>
    </>
  )
}

function NotFound() {
  return (
    <>
      <>
        <title>Page not found | {BRAND.name}</title>
        <meta name="robots" content="noindex, follow" />
      </>
      <PageHero eyebrow="404" title="Page not found" desc="The page you’re looking for doesn’t exist or has moved." />
      <section className="section">
        <div className="container center-action">
          <Link to="/" className="btn btn-primary">
            Back to home ↗
          </Link>
        </div>
      </section>
    </>
  )
}
function Layout() {
  const loc = useLocation()
  useEffect(() => {
    window.scrollTo(0, 0)
  }, [loc.pathname])
  const isAdmin = loc.pathname.startsWith('/admin')
  return (
    <>
      <a href="#content" className="skip-link">
        Skip to content
      </a>
      {!isAdmin && <Header />}
      <div id="content">
        <Suspense fallback={<p className="empty-state">Loading…</p>}>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/work" element={<Work />} />
          <Route path="/work/:slug" element={<ProjectDetail />} />
          <Route path="/themes" element={<Themes />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/privacy-policy" element={<Privacy />} />
          <Route path="/videos" element={<VideosPage />} />
          <Route path="/videos/:slug" element={<VideoPage />} />
          <Route path="/admin/*" element={<Admin />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
        </Suspense>
      </div>
      {!isAdmin && (
        <>
          <Footer />
          <FloatingWhatsApp />
        </>
      )}
    </>
  )
}
export default function App() {
  return (
    <BrowserRouter>
        <MediaProvider>
          <Layout />
        </MediaProvider>
      </BrowserRouter>
  )
}
