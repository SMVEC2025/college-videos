import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import compression from 'compression';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { getVideos, getVideoById, configOk } from './driveService.js';
import { streamVideo } from './streamProxy.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const PORT = process.env.PORT || 5000;

const app = express();
app.use(compression());            // gzip JSON responses
app.use(cors({ origin: (process.env.CORS_ORIGIN || '*').split(',') }));

/* ---------- health / config check ---------- */
app.get('/api/health', (_req, res) => {
  res.json({ ok: true, configured: configOk() });
});

/* ---------- list all videos ---------- */
app.get('/api/videos', async (req, res) => {
  if (!configOk()) {
    return res.status(500).json({
      error: 'Server not configured. Set DRIVE_FOLDER_ID and DRIVE_API_KEY in backend/.env',
    });
  }
  try {
    const force = req.query.refresh === '1';
    const { videos, cached } = await getVideos({ force });
    res.setHeader('Cache-Control', 'public, max-age=60');
    res.json({ count: videos.length, cached, videos });
  } catch (err) {
    res.status(err.status || 502).json({ error: err.message || 'Failed to load videos' });
  }
});

/* ---------- one video's metadata ---------- */
app.get('/api/videos/:id', async (req, res) => {
  try {
    const video = await getVideoById(req.params.id);
    if (!video) return res.status(404).json({ error: 'Video not found' });
    res.json(video);
  } catch (err) {
    res.status(502).json({ error: err.message });
  }
});

/* ---------- range-aware streaming proxy ---------- */
app.get('/api/stream/:id', streamVideo);

/* ---------- serve the built frontend (production) ---------- */
const dist = path.join(__dirname, '..', 'frontend', 'dist');
app.use(express.static(dist));
app.get('*', (_req, res) => {
  res.sendFile(path.join(dist, 'index.html'), (err) => {
    if (err) res.status(404).send('Frontend not built yet. Run `npm run build` in /frontend.');
  });
});

app.listen(PORT, () => {
  console.log(`\n🎬  College Memories API running on http://localhost:${PORT}`);
  console.log(`    Configured: ${configOk() ? 'yes ✅' : 'NO — check backend/.env ❌'}\n`);
});
