# webWithService

React + Vite + Tailwind CSS frontend and Express + MongoDB backend for a developer portfolio and client enquiry website.

## Setup

1. Copy `frontend/.env.example` to `frontend/.env` and set your WhatsApp number (country code + number, digits only).
2. Copy `backend/.env.example` to `backend/.env` and set MongoDB URI, a long random JWT secret, admin email, admin password and Cloudinary credentials.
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

Sign in at `/admin/login` with `ADMIN_EMAIL` and `ADMIN_PASSWORD` from the backend environment. A session lasts 8 hours.

The public `/themes` page lists active themes. Signed-in admins can manage themes at `/admin/themes`, including title, category, description, tags, live-preview URL, visibility and image. Theme images are uploaded to the `webwithservice/themes` folder in Cloudinary (JPG, PNG, WEBP or GIF; maximum 5 MB).

Manage homepage and project previews at `/admin/media`. Each uploaded video can be assigned to multiple places: Home's Hero, the Preview section on Home, My Work's project showcase, and any combination of project pages. Previews appear as thumbnails in project cards and play on the hero or relevant project detail pages. They never autoplay or preload the video file. Video uploads stream to Cloudinary in chunks (up to 2 GB); thumbnails are limited to 5 MB. Admins can publish, hide, replace or delete each preview. The homepage's “Explore services” button scrolls only when clicked.

Set `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY` and `CLOUDINARY_API_SECRET` in the backend environment. Keep all credentials on the backend.

## Website media

Sign in to the admin and add a video preview at `/admin/media`; select every homepage or project placement where it should appear. Add a thumbnail if needed. Assets are delivered through Cloudinary and do not need to be committed to the frontend.

Edit project titles, descriptions and tags in `frontend/src/App.jsx`.

## Deploy (backend on Render, frontend on Vercel or Render)

1. **Render (backend):** Root Directory `backend`, build `npm ci`, start `npm start`, add the keys from `backend/.env.example`.
2. **Frontend on Vercel:** Root Directory `frontend`, add the keys from `frontend/.env.example`, deploy.
   **Frontend on Render:** Static Site, Root Directory `frontend`, build `npm ci && npm run build`, publish `dist`, and add the rewrites listed in `render.yaml` (without them `/admin/login` gives 404).
3. Set `CLIENT_URL` on the backend to the exact frontend URL(s), then redeploy the backend.
4. If login fails, check the Render logs.

Free Render services sleep when idle, so the first request can take about a minute.
The backend needs a normal Node server (Render, Railway, VPS); it is not set up for Vercel serverless functions.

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
