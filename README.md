# webWithService

React + Vite + Tailwind CSS frontend and Express + MongoDB backend for a developer portfolio and client enquiry website.

## Setup

1. Copy `frontend/.env.example` to `frontend/.env` and set your WhatsApp number (country code + number, digits only).
2. Copy `backend/.env.example` to `backend/.env` and set MongoDB URI, a long random JWT secret, admin email, SMTP credentials and Cloudinary credentials.
3. Install dependencies in both folders: `npm install`.
4. Start backend: from `backend`, run `npm run dev`.
5. Start frontend: from `frontend`, run `npm run dev`.

Frontend: http://localhost:5173
Backend health: http://localhost:5001/api/health
Public themes: http://localhost:5173/themes
Admin login: http://localhost:5173/admin/login
Admin theme manager: http://localhost:5173/admin/themes
Admin preview manager: http://localhost:5173/admin/media

## Admin themes and sign-in

The public `/themes` page lists active themes. Sign in at `/admin/login` with the email configured as `ADMIN_EMAIL`; a one-time code is emailed through the configured SMTP or Brevo service. Codes expire after 10 minutes, can only be used once, and allow at most five incorrect attempts. Authenticated admins can manage themes at `/admin/themes`, including title, category, description, tags, live-preview URL, visibility and image. Theme images are uploaded to the `webwithservice/themes` folder in Cloudinary (JPG, PNG, WEBP or GIF; maximum 5 MB).

Manage homepage and project previews at `/admin/media`. Each uploaded video can be assigned to multiple places: Home's Hero, the Preview section on Home, My Work's project showcase, and any combination of project pages. Previews appear as thumbnails in project cards and play on the hero or relevant project detail pages. They never autoplay or preload the video file. Video uploads stream to Cloudinary in chunks (up to 2 GB); thumbnails are limited to 5 MB. Admins can publish, hide, replace or delete each preview. The homepage's “Explore services” button scrolls only when clicked.

For local development, set `SMTP_HOST`, `SMTP_PORT`, `SMTP_USER`, `SMTP_PASSWORD` and `SMTP_FROM`. To send OTPs through Brevo's HTTPS API instead of SMTP, set `OTP_EMAIL_PROVIDER=brevo`, `BREVO_API_KEY` and `BREVO_FROM` in the backend environment. `BREVO_FROM` must be a verified sender in Brevo; authenticating your own domain is recommended for reliable delivery. The default provider is `smtp`, so existing local SMTP setups continue to work. Also set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET`. Keep all credentials on the backend; do not add them to frontend environment variables.

Use the real SMTP server for your mail provider, not the sample `smtp.example.com` value. For Gmail, use `smtp.gmail.com`, port `587`, and a Google app password as `SMTP_PASSWORD`.

## Website media

Sign in to the admin and add a video preview at `/admin/media`; select every homepage or project placement where it should appear. Add a thumbnail if needed. Assets are delivered through Cloudinary and do not need to be committed to the frontend.

Edit project titles, descriptions and tags in `frontend/src/App.jsx`.

## Deploy notes

- **Build command:** `npm run build` (inside `frontend`). It runs `vite build` and then `scripts/prerender.mjs`, which creates a real HTML file for every page plus `sitemap.xml`, `robots.txt` and `llms.txt` using your domain. Publish the `dist` folder.
- **Set `VITE_SITE_URL`** to your real live domain (e.g. `https://webwithshiv.com`) in your hosting dashboard *before* building. Without it canonical links, sitemap and structured data point to the placeholder domain.
- **Env vars:** `VITE_API_URL`, `VITE_WHATSAPP_NUMBER`, `VITE_SITE_URL` and `VITE_CONTACT_EMAIL` are read at *build time*. If `VITE_WHATSAPP_NUMBER` is empty, WhatsApp links will not open a chat.
- **Hosting:** `frontend/vercel.json` (Vercel) and `frontend/public/_redirects` + `_headers` (Netlify) are included. They serve the pre-rendered pages, route `/admin/*` to `app.html` and return a real 404 for unknown URLs. On other hosts, serve `app.html` for `/admin/*` and `404.html` with status 404 for everything else.
- **Behind a proxy:** the backend sets `trust proxy` to 1 so rate limiting sees real visitor IPs (Render, Railway, Nginx, etc.). Set `TRUST_PROXY=0` only if the API is exposed directly to the internet.
- **Large video uploads:** the backend accepts chunk-streamed video uploads up to 2 GB and allows up to two hours per request. Configure any hosting proxy/load balancer to allow 2 GB request bodies and matching upload timeouts; Cloudinary account limits also apply.
- **JWT_SECRET** must be at least 32 characters, otherwise the server refuses to start.
- **Spam protection:** enquiries are limited to 8 per hour per IP, and the form has a hidden honeypot field.
- `/admin` is disallowed in `robots.txt` and the admin pages send `noindex`.

## Editing content, prices and SEO text

Everything important lives in **`frontend/src/config/site.js`**: brand name, pricing packages (`PRICING`), services, website types, FAQ, projects and the title/description of each page (`ROUTES`). Edit it once and the website, sitemap, `llms.txt`, structured data (JSON-LD) and pre-rendered HTML all update on the next build.

## After going live (SEO checklist)

1. Add the site in **Google Search Console** and submit `https://YOUR-DOMAIN/sitemap.xml`; use "Request indexing" on the home page.
2. Add the site in **Bing Webmaster Tools** (Bing powers many AI assistants) and submit the sitemap.
3. Create a free **Google Business Profile** and add your website link and WhatsApp number.
4. Put your website link on your Instagram, LinkedIn, GitHub and WhatsApp Business profiles and use the same name — **webWithService** — everywhere.
5. Add homepage and project images/videos in the media manager and, later, client testimonials.
6. Test with Google's Rich Results Test and PageSpeed Insights.

## Important before production

- Add homepage and project images/videos through `/admin/media`.
- Use HTTPS and a strong unique JWT secret.
- Restrict MongoDB network access and create a least-privilege database user.
- Deploy frontend and backend; set `VITE_API_URL` and `CLIENT_URL` to their production URLs.
- WhatsApp click-to-chat opens a prepared message; the visitor must press Send. The enquiry form independently saves to MongoDB.

## Preview media

- `/admin/media` uploads video previews. Title, description and at least one display placement are required; thumbnail and website URL are optional.
- Choose any combination of the clearly named home page, Work page and project page sections for each preview.
- Every preview keeps its `/videos/...` URL (for compatibility) and has VideoObject schema. Redeploy after adding previews so they are pre-rendered and added to `sitemap.xml` (`VITE_API_URL` must be reachable during the build).
- Themes accept up to 10 images and show them as a slideshow. Admin URL: `/admin/themes`.
- Deploy the backend first, then the frontend.
