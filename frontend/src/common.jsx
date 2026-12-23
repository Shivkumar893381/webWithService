import { cloneElement, isValidElement, useId } from 'react'
import { WHATSAPP_NUMBER, CONTACT_EMAIL } from './config/whatsapp'
import { SITE_URL } from './config/env'
import { BRAND, getRoute, buildOrganizationSchema, buildWebsiteSchema, buildBreadcrumbSchema } from './config/site'

// React 19 moves title/meta/link into <head> by itself
export function Meta({ path = '/', title, description, noindex = false, schema = [], image }) {
  const route = getRoute(path)
  const pageTitle = title || route?.title || BRAND.name
  const pageDescription = description || route?.description || BRAND.shortDescription
  const url = SITE_URL + (path === '/' ? '/' : path)
  const graph = noindex
    ? []
    : [
        buildOrganizationSchema({ siteUrl: SITE_URL, phone: WHATSAPP_NUMBER, email: CONTACT_EMAIL }),
        buildWebsiteSchema({ siteUrl: SITE_URL }),
        ...(path !== '/' && route ? [buildBreadcrumbSchema({ siteUrl: SITE_URL, path, title: route.h1 })] : []),
        ...schema,
      ]
  return (
    <>
      <title>{pageTitle}</title>
      <meta name="description" content={pageDescription} />
      <meta
        name="robots"
        content={noindex ? 'noindex, nofollow' : 'index, follow, max-image-preview:large, max-snippet:-1'}
      />
      <link rel="canonical" href={url} />
      <meta property="og:site_name" content={BRAND.name} />
      <meta property="og:locale" content={BRAND.locale} />
      <meta property="og:type" content="website" />
      <meta property="og:title" content={pageTitle} />
      <meta property="og:description" content={pageDescription} />
      <meta property="og:url" content={url} />
      <meta property="og:image" content={image || `${SITE_URL}/og-image.png`} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />
      <meta property="og:image:alt" content={`${BRAND.name} — website development services`} />
      <meta name="twitter:card" content="summary_large_image" />
      <meta name="twitter:title" content={pageTitle} />
      <meta name="twitter:description" content={pageDescription} />
      <meta name="twitter:image" content={image || `${SITE_URL}/og-image.png`} />
      {graph.map((item, i) => (
        <script key={i} type="application/ld+json">
          {JSON.stringify(item).replace(/</g, '\\u003c')}
        </script>
      ))}
    </>
  )
}

export function Field({ label, children }) {
  const id = useId()
  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      {isValidElement(children) ? cloneElement(children, { id }) : children}
    </div>
  )
}

