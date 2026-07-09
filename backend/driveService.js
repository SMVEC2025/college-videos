import 'dotenv/config';

const FOLDER_ID = process.env.DRIVE_FOLDER_ID;
const API_KEY = process.env.DRIVE_API_KEY;
const TTL = (Number(process.env.LIST_CACHE_TTL) || 300) * 1000;

const DRIVE_FILES = 'https://www.googleapis.com/drive/v3/files';

/* ---- tiny in-memory cache so we don't hit Drive on every request ---- */
let cache = { data: null, at: 0 };

/**
 * Turn "VID_20240202_160521.mp4" or "VID-20230605-WA0004.mp4" into a
 * human title + a real Date. Falls back gracefully for other names.
 */
function parseName(name) {
  const base = name.replace(/\.[^.]+$/, ''); // drop extension

  // Look for an 8-digit YYYYMMDD and optional HHMMSS.
  const m = base.match(/(\d{4})(\d{2})(\d{2})(?:[_-](\d{2})(\d{2})(\d{2}))?/);
  if (m) {
    const [, y, mo, d, hh, mi] = m;
    const date = new Date(
      Number(y), Number(mo) - 1, Number(d),
      Number(hh || 0), Number(mi || 0)
    );
    if (!Number.isNaN(date.getTime())) {
      const title = date.toLocaleDateString('en-US', {
        year: 'numeric', month: 'long', day: 'numeric',
      });
      return { title, timestamp: date.getTime() };
    }
  }
  return { title: base, timestamp: null };
}

function shape(file) {
  const { title, timestamp } = parseName(file.name);
  const meta = file.videoMediaMetadata || {};
  return {
    id: file.id,
    title,
    fileName: file.name,
    timestamp,                                   // for grouping/sorting
    createdTime: file.createdTime,
    durationMs: meta.durationMillis ? Number(meta.durationMillis) : null,
    width: meta.width || null,
    height: meta.height || null,
    // Thumbnails served straight from Drive's CDN (fast, no proxy needed).
    thumbnail: `https://drive.google.com/thumbnail?id=${file.id}&sz=w480`,
    thumbnailLarge: `https://drive.google.com/thumbnail?id=${file.id}&sz=w1280`,
  };
}

/** Fetch every video in the folder (paged), newest first. */
async function fetchAllFromDrive() {
  const videos = [];
  let pageToken;

  do {
    const url = new URL(DRIVE_FILES);
    url.search = new URLSearchParams({
      q: `'${FOLDER_ID}' in parents and mimeType contains 'video/' and trashed = false`,
      key: API_KEY,
      fields:
        'nextPageToken,files(id,name,createdTime,videoMediaMetadata(durationMillis,width,height))',
      orderBy: 'createdTime desc',
      pageSize: '1000',
      supportsAllDrives: 'true',
      includeItemsFromAllDrives: 'true',
      ...(pageToken ? { pageToken } : {}),
    }).toString();

    const res = await fetch(url);
    const data = await res.json();
    if (!res.ok) {
      const msg = data?.error?.message || `Drive HTTP ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      throw err;
    }
    for (const f of data.files || []) videos.push(shape(f));
    pageToken = data.nextPageToken;
  } while (pageToken);

  return videos;
}

/** Public: cached list. */
export async function getVideos({ force = false } = {}) {
  const fresh = cache.data && Date.now() - cache.at < TTL;
  if (fresh && !force) return { videos: cache.data, cached: true };

  const videos = await fetchAllFromDrive();
  cache = { data: videos, at: Date.now() };
  return { videos, cached: false };
}

/** Public: one video by id (from cache when possible). */
export async function getVideoById(id) {
  const { videos } = await getVideos();
  return videos.find((v) => v.id === id) || null;
}

export function configOk() {
  return Boolean(
    FOLDER_ID && API_KEY &&
    !FOLDER_ID.startsWith('your_') && !API_KEY.startsWith('your_')
  );
}

export { API_KEY };
