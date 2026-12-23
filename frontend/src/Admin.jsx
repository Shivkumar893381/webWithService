import { useCallback, useEffect, useState } from 'react'
import { Routes, Route, Link, useNavigate } from 'react-router-dom'
import { Meta, Field } from './common'
import { getWhatsAppLink } from './config/whatsapp'
import { API } from './config/env'
import { VIDEO_PLACEMENTS, mediaPlacements } from './config/site'

function Login() {
  const [email, setEmail] = useState('')
  const [code, setCode] = useState('')
  const [step, setStep] = useState('email')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const nav = useNavigate()

  async function requestCode(e) {
    e.preventDefault()
    setError('')
    setMessage('')
    setLoading(true)
    try {
      const r = await fetch(`${API}/auth/request-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message || 'Could not send a sign-in code.')
      setStep('code')
      setMessage(d.message)
    } catch (err) {
      setError(err.message || 'Could not send a sign-in code.')
    } finally {
      setLoading(false)
    }
  }

  async function verifyCode(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const r = await fetch(`${API}/auth/verify-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, code }),
      })
      const d = await r.json()
      if (!r.ok) throw new Error(d.message || 'Could not verify the sign-in code.')
      localStorage.setItem('adminToken', d.token)
      nav('/admin/dashboard')
    } catch (err) {
      setError(err.message || 'Could not verify the sign-in code.')
    } finally {
      setLoading(false)
    }
  }
  return (
    <>
      <Meta title="Admin Login | webWithService" noindex />
      <section className="admin-page">
        <form className="admin-card" onSubmit={step === 'email' ? requestCode : verifyCode}>
          <span className="eyebrow">PRIVATE AREA</span>
          <h1>Admin login</h1>
          <p>Sign in with a one-time code sent to your admin email.</p>
          {error && <div className="error-msg">{error}</div>}
          {message && <div className="success-msg">{message}</div>}
          <Field label="Email">
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} required disabled={step === 'code'} />
          </Field>
          {step === 'code' && (
            <Field label="6-digit sign-in code">
              <input
                type="text"
                inputMode="numeric"
                autoComplete="one-time-code"
                pattern="[0-9]{6}"
                maxLength="6"
                value={code}
                onChange={(e) => setCode(e.target.value.replace(/\D/g, '').slice(0, 6))}
                required
              />
            </Field>
          )}
          {step === 'email' ? (
            <button className="btn btn-primary full-btn" disabled={loading}>
              {loading ? 'Sending code...' : 'Email me a sign-in code ↗'}
            </button>
          ) : (
            <>
              <button className="btn btn-primary full-btn" disabled={loading}>
                {loading ? 'Verifying...' : 'Verify & sign in ↗'}
              </button>
              <button
                type="button"
                className="btn btn-light full-btn"
                disabled={loading}
                onClick={requestCode}
              >
                Send a new code
              </button>
            </>
          )}
        </form>
      </section>
    </>
  )
}

function Dashboard() {
  const [items, setItems] = useState([])
  const [error, setError] = useState('')
  const nav = useNavigate()
  const load = useCallback(async () => {
    try {
      const r = await fetch(`${API}/enquiries`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      })
      const d = await r.json()
      if (r.status === 401 || r.status === 403) {
        localStorage.removeItem('adminToken')
        nav('/admin/login')
        return
      }
      if (!r.ok) throw new Error(d.message)
      setItems(d.enquiries)
    } catch (e) {
      setError(e.message)
    }
  }, [nav])
  useEffect(() => {
    load()
  }, [load])
  async function updateStatus(id, status) {
    try {
      const r = await fetch(`${API}/enquiries/${id}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
        body: JSON.stringify({ status }),
      })
      if (r.status === 401 || r.status === 403) {
        localStorage.removeItem('adminToken')
        nav('/admin/login')
        return
      }
      if (!r.ok) {
        const d = await r.json().catch(() => ({}))
        throw new Error(d.message || 'Could not update status.')
      }
      setError('')
      load()
    } catch (e) {
      setError(e.message)
    }
  }
  return (
    <>
      <Meta title="Enquiry Dashboard | webWithService" noindex />
      <section className="section admin-dashboard">
        <div className="container">
          <div className="dashboard-head">
            <div>
              <span className="eyebrow">ADMIN</span>
              <h1>Project enquiries</h1>
              <p>Review and manage messages from potential clients.</p>
            </div>
            <div className="admin-nav-actions">
              <Link className="btn btn-light" to="/admin/themes">Manage themes</Link>
              <Link className="btn btn-light" to="/admin/media">Manage previews</Link>
              <button
                className="btn btn-light"
                onClick={() => {
                  localStorage.removeItem('adminToken')
                  nav('/admin/login')
                }}
              >
                Log out
              </button>
            </div>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <div className="stat-card">
            <b>{items.length}</b>
            <span>Total enquiries</span>
          </div>
          <div className="enquiry-list">
            {items.map((x) => (
              <article className="enquiry-card" key={x._id}>
                <div className="enquiry-top">
                  <div>
                    <h3>{x.name}</h3>
                    <span>
                      {x.email} · {x.phone}
                    </span>
                  </div>
                  <select value={x.status} onChange={(e) => updateStatus(x._id, e.target.value)}>
                    <option>New</option>
                    <option>Contacted</option>
                    <option>In Discussion</option>
                    <option>Converted</option>
                    <option>Closed</option>
                  </select>
                </div>
                <p>
                  <b>{x.projectType}</b> · {x.budget} · {x.timeline}
                </p>
                <p>{x.message}</p>
                <div className="enquiry-actions">
                  <a className="text-link" href={`tel:${x.phone}`}>
                    Call ↗
                  </a>
                  <a
                    className="text-link"
                    target="_blank"
                    rel="noreferrer"
                    href={getWhatsAppLink(`Hello ${x.name}, thanks for your enquiry about ${x.projectType}.`)}
                  >
                    WhatsApp ↗
                  </a>
                  <a className="text-link" href={`mailto:${x.email}`}>
                    Email ↗
                  </a>
                </div>
              </article>
            ))}
            {items.length === 0 && !error && (
              <p className="empty-state">No enquiries yet. New client enquiries will appear here.</p>
            )}
          </div>
        </div>
      </section>
    </>
  )
}

const emptyThemeForm = {
  title: '',
  category: '',
  description: '',
  previewUrl: '',
  tags: '',
  isActive: true,
  images: [],
}

function ThemeAdmin() {
  const [themes, setThemes] = useState([])
  const [form, setForm] = useState(emptyThemeForm)
  const [files, setFiles] = useState([])
  const [editingId, setEditingId] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const nav = useNavigate()

  const fetchThemes = useCallback(async () => {
    const response = await fetch(`${API}/themes/admin`, {
      headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
    })
    const data = await response.json()
    if (response.status === 401 || response.status === 403) {
      localStorage.removeItem('adminToken')
      nav('/admin/login')
      return null
    }
    if (!response.ok) throw new Error(data.message || 'Could not load themes.')
    return data.themes
  }, [nav])

  const loadThemes = useCallback(async () => {
    try {
      const data = await fetchThemes()
      if (data) setThemes(data)
    } catch (err) {
      setError(err.message || 'Could not load themes.')
    }
  }, [fetchThemes])

  useEffect(() => {
    let active = true
    fetchThemes()
      .then((data) => {
        if (active && data) setThemes(data)
      })
      .catch((err) => {
        if (active) setError(err.message || 'Could not load themes.')
      })
    return () => {
      active = false
    }
  }, [fetchThemes])

  function resetForm() {
    setForm(emptyThemeForm)
    setFiles([])
    setEditingId('')
  }

  function editTheme(theme) {
    setEditingId(theme._id)
    setFiles([])
    setForm({
      title: theme.title,
      category: theme.category,
      description: theme.description,
      previewUrl: theme.previewUrl || '',
      tags: (theme.tags || []).join(', '),
      isActive: theme.isActive,
      images: theme.images?.length ? theme.images : [{ url: theme.imageUrl, publicId: theme.imagePublicId }],
    })
    window.scrollTo(0, 0)
  }

  async function saveTheme(e) {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      if (form.images.length + files.length > 10) throw new Error('A theme can have up to 10 images.')
      if (!form.images.length && !files.length) throw new Error('Add at least one image.')
      const images = [...form.images]
      for (const file of files) {
        const d = await uploadImage(`${API}/themes/upload`, file)
        images.push({ url: d.imageUrl, publicId: d.imagePublicId })
      }

      const payload = {
        ...form,
        images,
        tags: form.tags.split(',').map((tag) => tag.trim()).filter(Boolean),
      }
      const response = await fetch(`${API}/themes${editingId ? `/${editingId}` : ''}`, {
        method: editingId ? 'PUT' : 'POST',
        headers: {
          Authorization: `Bearer ${localStorage.getItem('adminToken')}`,
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(payload),
      })
      const data = await response.json()
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken')
        nav('/admin/login')
        return
      }
      if (!response.ok) throw new Error(data.message || 'Could not save this theme.')
      resetForm()
      await loadThemes()
    } catch (err) {
      setError(err.message || 'Could not save this theme.')
    } finally {
      setLoading(false)
    }
  }

  async function removeTheme(theme) {
    if (!window.confirm(`Delete "${theme.title}"? This will also remove its Cloudinary images.`)) return
    setError('')
    try {
      const response = await fetch(`${API}/themes/${theme._id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${localStorage.getItem('adminToken')}` },
      })
      const data = await response.json()
      if (response.status === 401 || response.status === 403) {
        localStorage.removeItem('adminToken')
        nav('/admin/login')
        return
      }
      if (!response.ok) throw new Error(data.message || 'Could not delete this theme.')
      if (editingId === theme._id) resetForm()
      await loadThemes()
    } catch (err) {
      setError(err.message || 'Could not delete this theme.')
    }
  }

  return (
    <>
      <Meta title="Manage Themes | webWithService" noindex />
      <section className="section admin-dashboard">
        <div className="container">
          <div className="dashboard-head">
            <div>
              <span className="eyebrow">ADMIN · THEMES</span>
              <h1>Manage website themes</h1>
              <p>Add, update, and publish theme previews on your website.</p>
            </div>
            <div className="admin-nav-actions">
              <Link className="btn btn-light" to="/admin/dashboard">Enquiries</Link>
              <Link className="btn btn-light" to="/admin/media">Manage previews</Link>
              <button className="btn btn-light" onClick={() => { localStorage.removeItem('adminToken'); nav('/admin/login') }}>
                Log out
              </button>
            </div>
          </div>
          {error && <div className="error-msg">{error}</div>}
          <form className="theme-editor" onSubmit={saveTheme}>
            <div className="form-heading">
              <h2>{editingId ? 'Edit theme' : 'Add a theme'}</h2>
              {editingId && <button className="text-link" type="button" onClick={resetForm}>Cancel editing</button>}
            </div>
            <div className="form-grid">
              <Field label="Theme name *">
                <input value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} required minLength="2" maxLength="120" />
              </Field>
              <Field label="Category *">
                <input value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} required maxLength="80" placeholder="e.g. E-commerce" />
              </Field>
              <Field label="Preview / live URL">
                <input type="url" value={form.previewUrl} onChange={(e) => setForm({ ...form, previewUrl: e.target.value })} placeholder="https://" />
              </Field>
              <Field label="Tags (comma separated)">
                <input value={form.tags} onChange={(e) => setForm({ ...form, tags: e.target.value })} placeholder="React, Modern, Store" />
              </Field>
              <div className="field full">
                <label>Description *</label>
                <textarea value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required minLength="5" maxLength="2000" rows="4" />
              </div>
              <Field label="Theme images (select several, max 10, 5 MB each). First image is the cover.">
                <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/gif" onChange={(e) => setFiles([...e.target.files])} />
              </Field>
              <label className="consent theme-active">
                <input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />
                Show this theme publicly
              </label>
              <div className="thumbs full">
                {form.images.map((img) => (
                  <figure key={img.publicId}>
                    <img src={img.url} alt="" />
                    <button type="button" onClick={() => setForm({ ...form, images: form.images.filter((x) => x !== img) })}>Remove</button>
                  </figure>
                ))}
                {files.length > 0 && <p>{files.length} new image(s) will upload when you save.</p>}
              </div>
              <div className="form-actions full">
                <button className="btn btn-primary" disabled={loading}>
                  {loading ? 'Saving...' : editingId ? 'Save changes' : 'Add theme'}
                </button>
              </div>
            </div>
          </form>
          <div className="admin-theme-list">
            <h2>All themes <span>{themes.length}</span></h2>
            {themes.length ? (
              <div className="theme-admin-grid">
                {themes.map((theme) => (
                  <article className="theme-admin-card" key={theme._id}>
                    <img src={theme.imageUrl} alt="" />
                    <div>
                      <span className={theme.isActive ? 'theme-status active' : 'theme-status'}>{theme.isActive ? 'Published' : 'Hidden'}</span>
                      <h3>{theme.title}</h3>
                      <p>{theme.category}</p>
                      <div className="theme-admin-actions">
                        <button className="text-link" onClick={() => editTheme(theme)}>Edit</button>
                        <button className="text-link danger-link" onClick={() => removeTheme(theme)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="empty-state">No themes added yet.</p>}
          </div>
        </div>
      </section>
    </>
  )
}

const emptyVideo = { title: '', description: '', placements: ['hero'], websiteUrl: '', order: 0, imageUrl: '', imagePublicId: '', videoUrl: '', videoPublicId: '', isActive: true }
const MAX_VIDEO = 2 * 1024 * 1024 * 1024
const auth = () => ({ Authorization: `Bearer ${localStorage.getItem('adminToken')}` })

async function uploadImage(url, file) {
  const body = new FormData()
  body.append('image', file)
  const r = await fetch(url, { method: 'POST', headers: auth(), body })
  const d = await r.json()
  if (!r.ok) throw new Error(d.message || 'Could not upload the image.')
  return d
}

function uploadVideo(file, onProgress) {
  return new Promise((resolve, reject) => {
    const x = new XMLHttpRequest()
    const body = new FormData()
    body.append('video', file)
    x.open('POST', `${API}/media/upload-video`)
    x.setRequestHeader('Authorization', auth().Authorization)
    x.upload.onprogress = (e) => e.lengthComputable && onProgress(Math.round((e.loaded / e.total) * 100))
    x.onload = () => {
      try {
        const d = JSON.parse(x.responseText)
        if (x.status < 300) resolve(d)
        else reject(new Error(d.message || 'Could not upload this video.'))
      } catch {
        reject(new Error('Invalid response from the server.'))
      }
    }
    x.onerror = () => reject(new Error('Video upload failed. Check your connection.'))
    x.send(body)
  })
}

function MediaAdmin() {
  const [items, setItems] = useState([])
  const [form, setForm] = useState(emptyVideo)
  const [video, setVideo] = useState(null)
  const [thumb, setThumb] = useState(null)
  const [editingId, setEditingId] = useState('')
  const [progress, setProgress] = useState(0)
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [message, setMessage] = useState('')
  const [formKey, setFormKey] = useState(0)
  const nav = useNavigate()
  const set = (key) => (e) => setForm({ ...form, [key]: e.target.value })

  const api = useCallback(async (path, options = {}) => {
    const r = await fetch(`${API}/media${path}`, { ...options, headers: { ...auth(), 'Content-Type': 'application/json' } })
    if (r.status === 401 || r.status === 403) {
      localStorage.removeItem('adminToken')
      nav('/admin/login')
    }
    const d = await r.json()
    if (!r.ok) throw new Error(d.message || 'Request failed.')
    return d
  }, [nav])
  const load = useCallback(() => api('/admin').then((d) => setItems(d.media)).catch((e) => setError(e.message)), [api])
  useEffect(() => { load() }, [load])

  function reset() {
    setForm(emptyVideo); setVideo(null); setThumb(null); setEditingId(''); setProgress(0); setFormKey((k) => k + 1)
  }
  function edit(item) {
    reset()
    setEditingId(item._id)
    setForm(Object.fromEntries(Object.keys(emptyVideo).map((k) => [k, item[k] ?? emptyVideo[k]])))
    window.scrollTo(0, 0)
  }
  async function save(e) {
    e.preventDefault()
    if (!form.placements.length) {
      setError('Choose at least one place to show this preview.')
      return
    }
    setBusy(true); setError(''); setMessage('')
    try {
      const data = { ...form, order: Number(form.order) }
      if (thumb) {
        const d = await uploadImage(`${API}/media/upload`, thumb)
        Object.assign(data, { imageUrl: d.imageUrl, imagePublicId: d.imagePublicId })
      }
      if (video) {
        const d = await uploadVideo(video, setProgress)
        Object.assign(data, { videoUrl: d.videoUrl, videoPublicId: d.videoPublicId })
        setForm((c) => ({ ...c, videoUrl: d.videoUrl, videoPublicId: d.videoPublicId }))
        setVideo(null)
      }
      await api(editingId ? `/${editingId}` : '', { method: editingId ? 'PUT' : 'POST', body: JSON.stringify(data) })
      reset()
      setMessage('Preview saved.')
      await load()
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }
  async function remove(item) {
    if (!window.confirm(`Delete "${item.title}"?`)) return
    try {
      await api(`/${item._id}`, { method: 'DELETE' })
      if (editingId === item._id) reset()
      await load()
    } catch (err) {
      setError(err.message)
    }
  }
  const label = (item) => mediaPlacements(item)
    .map((placement) => VIDEO_PLACEMENTS.find((option) => option.value === placement)?.label || placement)
    .join(', ')

  return (
    <>
      <Meta title="Manage Previews | webWithService" noindex />
      <section className="section admin-dashboard">
        <div className="container">
          <div className="dashboard-head">
            <h1>Manage previews</h1>
            <div className="admin-nav-actions">
              <Link className="btn btn-light" to="/admin/dashboard">Enquiries</Link>
              <Link className="btn btn-light" to="/admin/themes">Manage themes</Link>
              <button className="btn btn-light" onClick={() => { localStorage.removeItem('adminToken'); nav('/admin/login') }}>Log out</button>
            </div>
          </div>
          {error && <div className="error-msg">{error}</div>}
          {message && <div className="success-msg">{message}</div>}
          <form className="theme-editor" onSubmit={save} key={formKey}>
            <div className="form-heading">
              <h2>{editingId ? 'Edit preview' : 'Add a preview'}</h2>
              {editingId && <button className="text-link" type="button" onClick={reset}>Cancel editing</button>}
            </div>
            <div className="form-grid">
              <Field label="Title * (shown on Google)"><input value={form.title} onChange={set('title')} required minLength="2" maxLength="120" /></Field>
              <fieldset className="field full placement-fieldset">
                <legend>Where should this preview appear? *</legend>
                <div className="placement-options">
                  {VIDEO_PLACEMENTS.map((option) => (
                    <label className="placement-option" key={option.value}>
                      <input
                        type="checkbox"
                        checked={form.placements.includes(option.value)}
                        onChange={() => setForm((current) => ({
                          ...current,
                          placements: current.placements.includes(option.value)
                            ? current.placements.filter((placement) => placement !== option.value)
                            : [...current.placements, option.value],
                        }))}
                      />
                      {option.label}
                    </label>
                  ))}
                </div>
                <span className="form-footnote">Choose every section or project where this preview should appear.</span>
              </fieldset>
              <div className="field full">
                <label htmlFor="vdesc">Description * (10–500 characters, used for SEO)</label>
                <textarea id="vdesc" rows="3" value={form.description} onChange={set('description')} required minLength="10" maxLength="500" />
              </div>
              <Field label="Website URL (optional, shows “Visit website”)"><input type="url" value={form.websiteUrl} onChange={set('websiteUrl')} placeholder="https://" /></Field>
              <Field label="Order (smaller number shows first)"><input type="number" min="0" max="999" value={form.order} onChange={set('order')} /></Field>
              <Field label={`Video file (MP4, WEBM, MOV, MKV; max 2 GB)${form.videoUrl ? ' · optional to replace' : ' *'}`}>
                <input type="file" accept="video/mp4,video/webm,video/quicktime,video/x-matroska" required={!form.videoUrl}
                  onChange={(e) => {
                    const file = e.target.files[0]
                    if (file?.size > MAX_VIDEO) { e.target.value = ''; setError('Video must be 2 GB or smaller.'); return }
                    setVideo(file || null)
                  }} />
              </Field>
              <Field label="Thumbnail (optional; made from the video if empty; max 5 MB)">
                <input type="file" accept="image/jpeg,image/png,image/webp" onChange={(e) => setThumb(e.target.files[0] || null)} />
              </Field>
              {form.imageUrl && !thumb && (
                <div className="thumbs full"><figure><img src={form.imageUrl} alt="Current thumbnail" />
                  <button type="button" onClick={() => setForm({ ...form, imageUrl: '', imagePublicId: '' })}>Remove</button></figure></div>
              )}
              <label className="consent"><input type="checkbox" checked={form.isActive} onChange={(e) => setForm({ ...form, isActive: e.target.checked })} />Show publicly</label>
              <div className="form-actions full">
                <button className="btn btn-primary" disabled={busy}>{busy ? (video ? `Uploading ${progress}%` : 'Saving...') : editingId ? 'Save changes' : 'Add preview'}</button>
              </div>
            </div>
          </form>
          <div className="admin-theme-list">
            <h2>All previews <span>{items.length}</span></h2>
            {items.length ? (
              <div className="theme-admin-grid">
                {items.map((item) => (
                  <article className="theme-admin-card" key={item._id}>
                    <img src={item.posterUrl || item.imageUrl} alt="" loading="lazy" />
                    <div>
                      <span className={item.isActive && item.videoUrl ? 'theme-status active' : 'theme-status'}>{!item.videoUrl ? 'Old image, not shown' : item.isActive ? 'Published' : 'Hidden'}</span>
                      <h3>{item.title}</h3>
                      <p>{label(item)}</p>
                      <div className="theme-admin-actions">
                        <button className="text-link" type="button" onClick={() => edit(item)}>Edit</button>
                        <button className="text-link danger-link" type="button" onClick={() => remove(item)}>Delete</button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            ) : <p className="empty-state">No previews yet. Add your first one above.</p>}
          </div>
        </div>
      </section>
    </>
  )
}

export default function Admin() {
  return (
    <Routes>
      <Route path="login" element={<Login />} />
      <Route path="dashboard" element={<Dashboard />} />
      <Route path="themes" element={<ThemeAdmin />} />
      <Route path="media" element={<MediaAdmin />} />
      <Route path="*" element={<Login />} />
    </Routes>
  )
}
