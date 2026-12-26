import { createContext, useContext, useEffect, useRef, useState } from 'react'
import { Link, useLocation, useParams } from 'react-router-dom'
import { Meta } from './common'
import { readCache, writeCache } from './cache'
import { getWhatsAppLink } from './config/env'
import { API, SITE_URL } from './config/env'
import { getRoute, videoPath, buildVideoSchema } from './config/site'

export const MediaContext = createContext([])
const LoadingContext = createContext(true)

export function MediaProvider({ children }) {
  const [media, setMedia] = useState(() => readCache('media'))
  const [loading, setLoading] = useState(true)
  const admin = useLocation().pathname.startsWith('/admin')
  useEffect(() => {
    if (admin) return
    fetch(`${API}/media`)
      .then((r) => (r.ok ? r.json() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((d) => { setMedia(d.media); writeCache('media', d.media) })
      .catch((e) => console.error('Could not load previews:', e))
      .finally(() => setLoading(false))
  }, [admin])
  return (
    <LoadingContext.Provider value={loading}>
      <MediaContext.Provider value={media}>{children}</MediaContext.Provider>
    </LoadingContext.Provider>
  )
}

// Cloudinary: modern format and the right size
const img = (url, width) => url?.replace('/image/upload/', `/image/upload/f_auto,q_auto,c_limit,w_${width}/`)

function useInView() {
  const ref = useRef(null)
  const [inView, setInView] = useState(false)
  useEffect(() => {
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold: 0.35 })
    if (ref.current) observer.observe(ref.current)
    return () => observer.disconnect()
  }, [])
  return [ref, inView]
}

// Autoplays muted, only while visible (saves mobile data). Loops; never switches by itself.
function Player({ video }) {
  const [box, inView] = useInView()
  const el = useRef(null)
  const [muted, setMuted] = useState(true)
  const [paused, setPaused] = useState(() => window.matchMedia('(prefers-reduced-motion: reduce)').matches || !!navigator.connection?.saveData)
  const [fallback, setFallback] = useState(false)
  useEffect(() => {
    if (inView && !paused) el.current.play().catch((e) => e.name === 'NotAllowedError' && setPaused(true))
    else el.current.pause()
  }, [inView, paused, fallback])
  return (
    <div className="player" ref={box}>
      <video ref={el} src={fallback ? video.fallbackUrl : video.videoUrl} poster={img(video.posterUrl, 960)} muted={muted} loop playsInline
        preload="none" aria-label={video.title} onError={() => setFallback(true)} />
      <div className="player-controls">
        <button type="button" onClick={() => setPaused(!paused)}>{paused ? 'Play' : 'Pause'}</button>
        <button type="button" onClick={() => setMuted(!muted)}>{muted ? 'Sound on' : 'Sound off'}</button>
      </div>
    </div>
  )
}

const Visit = ({ url, className = 'btn btn-primary' }) =>
  url ? <a className={className} href={url} target="_blank" rel="noopener noreferrer">Visit website</a> : null

export function Hero({ title, videos }) {
  const [index, setIndex] = useState(0)
  const loading = useContext(LoadingContext)
  const video = videos[index % (videos.length || 1)]
  return (
    <section className="hero">
      <div className={`container ${video || loading ? 'hero-grid' : ''}`}>
        <div>
          <h1>{title}</h1>
          <p className="hero-lead">Business websites, online stores, portfolios and custom web apps that load fast and are ready for Google. Packages start from ₹4,999.</p>
          <div className="hero-actions">
            <Link to="/contact" className="btn btn-primary">Get a free quote</Link>
            <a className="btn btn-green" href={getWhatsAppLink()} target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a>
            <a className="btn btn-outline-white" href="#services">Explore services</a>
          </div>
        </div>
        {loading && !video && <div className="stage"><div className="player" /></div>}
        {video && (
          <div className="stage">
            <div className="stage-bar">
              <span className="stage-url">{video.websiteUrl ? video.websiteUrl.replace(/^https?:\/\//, '') : video.title}</span>
              {videos.length > 1 && (
                <button type="button" className="btn btn-light" onClick={() => setIndex((index + 1) % videos.length)}>
                  Next preview ({(index % videos.length) + 1}/{videos.length})
                </button>
              )}
            </div>
            <Player key={video._id} video={video} />
            <div className="stage-info">
              <div>
                <h2><Link to={videoPath(video)}>{video.title}</Link></h2>
                <p>{video.description}</p>
              </div>
              <Visit url={video.websiteUrl} />
            </div>
            {videos.length > 1 && (
              <div className="stage-picks">
                {videos.map((v, i) => (
                  <button type="button" key={v._id} onClick={() => setIndex(i)} aria-pressed={v._id === video._id} aria-label={`Play ${v.title}`}>
                    <img src={img(v.posterUrl, 200)} alt="" loading="lazy" />
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  )
}

export function VideoGrid({ videos }) {
  if (!videos.length) return null
  return (
    <div className="video-grid">
      {videos.map((v) => (
        <article className="video-card" key={v._id}>
          <Player video={v} />
          <div>
            <h3><Link to={videoPath(v)}>{v.title}</Link></h3>
            <p>{v.description}</p>
            <div className="card-links">
              <Link className="text-link" to={videoPath(v)}>View preview</Link>
              <Visit url={v.websiteUrl} className="text-link" />
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

export function Showcase({ videos, title }) {
  if (!videos.length) return null
  return (
    <section className="section">
      <div className="container">
        <div className="section-title"><h2>{title}</h2></div>
        <VideoGrid videos={videos} />
      </div>
    </section>
  )
}

export function ProjectCard({ project, video }) {
  const path = `/work/${project.slug}`
  return (
    <article className="project-card">
      <Link to={path} className="project-media" aria-label={`View ${project.title}`}>
        {video ? <img src={img(video.posterUrl, 700)} alt={video.title} loading="lazy" decoding="async" /> : project.category}
      </Link>
      <div className="project-info">
        <span className="eyebrow">{project.category}</span>
        <h3><Link to={path}>{project.title}</Link></h3>
        <p>{project.desc}</p>
        <div className="tag-row">{project.tags.map((t) => <span key={t}>{t}</span>)}</div>
        <div className="card-links">
          <Link className="text-link" to={path}>View project details</Link>
          <Visit url={video?.websiteUrl} className="text-link" />
        </div>
      </div>
    </article>
  )
}

export function VideosPage() {
  const videos = useContext(MediaContext)
  const loading = useContext(LoadingContext)
  return (
    <>
      <Meta path="/videos" schema={videos.map((video) => buildVideoSchema({ siteUrl: SITE_URL, video }))} />
      <main className="section">
        <div className="container">
          <div className="section-title"><h1>{getRoute('/videos').h1}</h1></div>
          <VideoGrid videos={videos} />
          {!videos.length && <p className="empty-state">{loading ? 'Loading previews…' : 'Previews are coming soon.'}</p>}
        </div>
      </main>
    </>
  )
}

export function VideoPage() {
  const { slug } = useParams()
  const videos = useContext(MediaContext)
  const loading = useContext(LoadingContext)
  const video = videos.find((v) => slug.endsWith(v._id))
  if (!video) {
    return (
      <main className="section"><div className="container">
        <p className="empty-state">{loading ? 'Loading preview…' : <>This preview is not available. <Link className="text-link" to="/videos">See all previews</Link></>}</p>
      </div></main>
    )
  }
  return (
    <>
      <Meta path={videoPath(video)} title={`${video.title} | webWithService`} description={video.description} image={video.posterUrl}
        schema={[buildVideoSchema({ siteUrl: SITE_URL, video })]} />
      <main className="section">
        <div className="container watch">
          <div className="stage"><Player key={video._id} video={video} /></div>
          <h1>{video.title}</h1>
          <p>{video.description}</p>
          <div className="hero-actions">
            <Visit url={video.websiteUrl} />
            <Link className="btn btn-light" to="/videos">All previews</Link>
          </div>
        </div>
      </main>
    </>
  )
}

// Auto slideshow for theme images; pauses on hover or keyboard focus and when off screen
export function Slider({ images, title }) {
  const [box, inView] = useInView()
  const [index, setIndex] = useState(0)
  const [hold, setHold] = useState(false)
  const count = images.length
  useEffect(() => {
    if (count < 2 || hold || !inView || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const timer = setTimeout(() => setIndex((index + 1) % count), 3500)
    return () => clearTimeout(timer)
  }, [index, hold, inView, count])
  return (
    <div className="slider" ref={box} onMouseEnter={() => setHold(true)} onMouseLeave={() => setHold(false)} onFocus={() => setHold(true)} onBlur={() => setHold(false)}>
      {images.map((src, i) =>
        i === index || i === (index + 1) % count || i === (index - 1 + count) % count ? (
          <img key={src} className={i === index ? 'on' : ''} src={img(src, 800)} alt={i === index ? `${title} theme preview ${i + 1}` : ''} loading="lazy" />
        ) : null,
      )}
      {count > 1 && (
        <>
          <button type="button" className="prev" aria-label="Previous image" onClick={() => setIndex((index - 1 + count) % count)}>‹</button>
          <button type="button" className="next" aria-label="Next image" onClick={() => setIndex((index + 1) % count)}>›</button>
          <div className="dots-row">
            {images.map((src, i) => <button type="button" key={src} aria-label={`Image ${i + 1}`} aria-current={i === index} onClick={() => setIndex(i)} />)}
          </div>
        </>
      )}
    </div>
  )
}
