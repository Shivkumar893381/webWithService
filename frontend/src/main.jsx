import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'

// Pre-rendered pages ship static SEO tags for crawlers that don't run JavaScript.
// React re-adds the right ones for the current page, so remove the static copies to avoid duplicates.
document.querySelectorAll('[data-prerender], head > title').forEach((el) => el.remove())

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
