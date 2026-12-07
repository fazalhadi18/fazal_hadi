# Fazal Hadi — Video Editor Portfolio (MERN)

A public portfolio site plus a secure admin dashboard.
**Stack:** React + Vite · Express · MongoDB Atlas (Mongoose) · Cloudinary · JWT · Vercel.

```
fazal_hadi/
├── backend/    Express API  (deploys to Vercel as a serverless function)
└── frontend/   React SPA    (deploys to Vercel as a static site)
```
`mode_models/` folders are reserved for future use and contain no logic.

---

## 1. Accounts you need (all have free tiers)
1. **MongoDB Atlas** – create a free cluster → *Database Access*: create a user + password → *Network Access*: add `0.0.0.0/0` (needed for Vercel's changing IPs) → *Connect → Drivers*: copy the connection string (add a database name, e.g. `.../fazal_hadi?retryWrites=true&w=majority`).
2. **Cloudinary** – Dashboard shows *Cloud name*, *API key*, *API secret*.
3. **Vercel** + a GitHub account.

## 2. Run locally
```bash
# Backend
cd backend
cp .env.example .env        # then fill in the values (see section 5)
npm install
npm run create-admin        # creates the first admin + default categories/content
npm run dev                 # http://localhost:5000

# Frontend (new terminal)
cd frontend
cp .env.example .env        # set VITE_WHATSAPP_NUMBER
npm install
npm run dev                 # http://localhost:5173
```
- Website: <http://localhost:5173>
- Admin: <http://localhost:5173/admin/login>

### Creating the first admin (no public registration exists)
Put `ADMIN_NAME`, `ADMIN_EMAIL`, `ADMIN_PASSWORD` (min. 10 chars) in `backend/.env` and run `npm run create-admin`,
or pass them directly: `node scripts/createAdmin.js "Fazal Hadi" you@email.com "a-long-password"`.
Afterwards delete `ADMIN_PASSWORD` from `.env`. The script is safe to re-run and never overwrites an existing admin.

## 3. Build
```bash
cd frontend && npm run build     # output in frontend/dist
```

## 4. Deploy to Vercel (two projects from one repo)
Push the whole `fazal_hadi` folder to GitHub (`.env` files are git-ignored), then:

**Backend project** — *Add New → Project* → import repo → **Root Directory: `backend`** → Framework: *Other*.
Add environment variables: `NODE_ENV=production`, `MONGO_URI`, `JWT_SECRET`, `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `FRONTEND_URL` (set after the frontend is deployed; comma-separate multiple domains). Deploy and check `https://YOUR-API.vercel.app/api/health`.

**Frontend project** — import the same repo → **Root Directory: `frontend`** → Framework: *Vite*.
Variables: `VITE_API_URL=https://YOUR-API.vercel.app/api` and `VITE_WHATSAPP_NUMBER=923XXXXXXXXX`.
`frontend/vercel.json` already rewrites all routes to `index.html` so `/admin/login` works on refresh.

Finally, set `FRONTEND_URL` on the backend to the frontend's URL and **redeploy the backend** (CORS).
Run `npm run create-admin` once from your computer with the *production* `MONGO_URI` in `backend/.env`.

### Enable Cloudinary video uploads
1. Sign in to [Cloudinary](https://cloudinary.com/), open the Console dashboard, and copy the **Cloud name**, **API Key**, and **API Secret**.
2. For local development, copy `backend/.env.example` to `backend/.env` and paste those three values into the matching `CLOUDINARY_*` entries. Keep the API secret in the backend environment only; never put it in a `VITE_*` variable or frontend code.
3. In Vercel, open the **backend** project → **Settings → Environment Variables**. Add `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, and `CLOUDINARY_API_SECRET` for the Production environment (and Preview too if you test preview deployments).
4. Redeploy the backend project so it reads the new values. The frontend does not need Cloudinary credentials; it requests a signed upload from the API, then uploads the video directly to Cloudinary.
5. In the admin dashboard, upload the video. For the hero showcase, click **Save changes** after the upload finishes.

If upload still fails, confirm the three values are on the **backend** Vercel project and that it was redeployed. Check the Cloudinary account's video upload limits for the selected file size.

## 5. Environment variables
**backend/.env**
| Variable | Purpose |
|---|---|
| `PORT` | Local port (default 5000) |
| `NODE_ENV` | `development` or `production` |
| `MONGO_URI` | Atlas connection string |
| `JWT_SECRET` | Long random string, e.g. `node -e "console.log(require('crypto').randomBytes(48).toString('hex'))"` |
| `CLOUDINARY_*` | Cloud name / API key / API secret (server only) |
| `FRONTEND_URL` | Allowed CORS origin(s) |
| `ADMIN_*` | Only for `create-admin` |

**frontend/.env**: `VITE_API_URL`, `VITE_WHATSAPP_NUMBER` (digits with country code, no `+`).

## 6. How uploads work
- **Videos** (up to 500 MB): when Cloudinary is configured, the browser sends the file directly to Cloudinary using a signed upload. Without Cloudinary, the browser sends 3 MB chunks to the API and they are stored in MongoDB. This stays below Vercel's ~4.5 MB request limit and supports byte-range playback.
- **Google Drive videos**: paste a Drive share link in the hero showcase field or choose Google Drive as a project video source. Set the Drive file's General access to **Anyone with the link** and role **Viewer**; the site embeds Drive's player.
- **Images** (thumbnail, profile, client photo; up to 4 MB): uploaded via the API (Multer → Cloudinary).
- Video URLs and asset metadata are saved in MongoDB. Database stored video chunks are also removed when a video is deleted or replaced.
- Cloudinary's free plan caps single video files (~100 MB). If a large upload is rejected, check your plan's limit.

## 7. API summary
Public: `GET /api/videos` (published only), `GET /api/videos/:id`, `GET /api/categories`, `GET /api/portfolio`, `GET /api/testimonials`.
Auth: `POST /api/auth/login` (rate-limited), `GET /api/auth/me`, `POST /api/auth/logout`, `PUT /api/auth/password`.
Admin (Bearer token): video/category/testimonial create-update-delete, `PATCH /api/videos/:id/status`, `PUT /api/portfolio`, `GET /api/admin/dashboard/stats`, `GET /api/admin/dashboard/recent-activity`, `GET /api/videos/upload/signature`, `POST /api/videos/upload/image`.
Query params for lists: `page`, `limit`, `search`, `category` (slug), plus `all=true&status=` for admins.

## 8. Notes
- The contact form opens WhatsApp with a pre-filled message; the visitor must press **Send** there. The site says so and never claims delivery.
- Dashboard "Featured projects" replaces a second, duplicate "Total projects" count.
- The admin token is kept in `localStorage` (7-day expiry). Logging out discards it.
- The logo is the `FH` mark; Adobe apps use lettermark badges (their logos are not in the icon pack).
- Text for About, Services, Experience and Testimonials is **placeholder** until edited in the admin.

## 9. Testing checklist
Run through the 20-point list in your brief after deploying. Quick smoke test: log in → add a draft video with a YouTube URL → confirm it is **not** on the public site → publish → confirm it appears → delete it.
