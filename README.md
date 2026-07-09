# 🎬 College Memories — React + Node OTT site

A Netflix/OTT-style site that lists your Google Drive videos and streams them
fast. Organized as a **React (Vite) frontend** and a **Node/Express backend**.

```
college-memory/
├─ backend/          Express API + Drive fetch + streaming proxy
│  ├─ server.js         routes
│  ├─ driveService.js   Drive listing + caching + title parsing
│  ├─ streamProxy.js    Range-aware video streaming
│  └─ .env              your FOLDER_ID + API_KEY  (already filled)
└─ frontend/         React app (Vite)
   └─ src/
      ├─ App.jsx
      ├─ components/   Navbar, Hero, VideoCard, PlayerModal, States
      └─ hooks/        useVideos
```

## Why this is fast & optimized
- **API key stays on the server** — never shipped to the browser.
- **Cached listing** — Drive is queried at most once every 5 min (`LIST_CACHE_TTL`),
  responses are gzip-compressed.
- **Range streaming** — `/api/stream/:id` forwards HTTP Range headers to Drive,
  so the `<video>` player seeks & buffers instantly instead of downloading whole.
- **Lazy thumbnails** from Drive's CDN, code-split React bundle, skeleton loaders.
- **Auto-titles** — `VID_20240202_...` becomes "February 2, 2024", grouped by year.

---

## Run it (development)

Two terminals:

**1) Backend**
```bash
cd backend
npm install
npm run dev        # http://localhost:5000
```

**2) Frontend**
```bash
cd frontend
npm install
npm run dev        # http://localhost:5173  ← open this
```
The frontend proxies `/api` to the backend automatically.

---

## Run it (production, single server)
```bash
cd frontend && npm install && npm run build   # builds to frontend/dist
cd ../backend && npm install && npm start     # serves API + the built site
# open http://localhost:5000
```

## Deploy
- **Backend**: Render / Railway / Fly.io / any Node host. Set the same `.env` vars.
- **Frontend**: build and serve from the backend (above), or host `dist/` on
  Netlify/Vercel and point it at the backend URL.

> 🔒 In production set `CORS_ORIGIN` in `backend/.env` to your real frontend URL,
> and restrict the API key in Google Cloud to the Drive API.
