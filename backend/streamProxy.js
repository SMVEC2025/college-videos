import { API_KEY } from './driveService.js';

/**
 * Stream a Drive video through our server with HTTP Range support.
 *
 * Why proxy at all?  It lets the browser's <video> element do partial
 * requests (seek, buffer-ahead) against a same-origin URL, and keeps the
 * API key on the server. We simply forward the client's Range header to
 * Drive's media endpoint and pipe the response straight back.
 */
export async function streamVideo(req, res) {
  const { id } = req.params;
  if (!id) return res.status(400).json({ error: 'Missing file id' });

  const driveUrl =
    `https://www.googleapis.com/drive/v3/files/${id}` +
    `?alt=media&key=${API_KEY}&supportsAllDrives=true`;

  // Forward Range so Drive returns a 206 partial when the player seeks.
  const headers = {};
  if (req.headers.range) headers.Range = req.headers.range;

  try {
    const driveRes = await fetch(driveUrl, { headers });

    if (!driveRes.ok && driveRes.status !== 206) {
      return res
        .status(driveRes.status)
        .json({ error: `Drive returned ${driveRes.status}` });
    }

    // Relay the headers the video element cares about.
    res.status(driveRes.status); // 200 or 206
    for (const h of [
      'content-type',
      'content-length',
      'content-range',
      'accept-ranges',
      'last-modified',
      'etag',
    ]) {
      const val = driveRes.headers.get(h);
      if (val) res.setHeader(h, val);
    }
    if (!driveRes.headers.get('accept-ranges')) {
      res.setHeader('Accept-Ranges', 'bytes');
    }
    // Let the browser/CDN cache chunks for a day.
    res.setHeader('Cache-Control', 'public, max-age=86400');

    // Pipe the web ReadableStream to the Node response.
    const reader = driveRes.body.getReader();
    const pump = async () => {
      try {
        for (;;) {
          const { done, value } = await reader.read();
          if (done) break;
          if (!res.write(Buffer.from(value))) {
            // Respect backpressure.
            await new Promise((r) => res.once('drain', r));
          }
        }
        res.end();
      } catch {
        res.end();
      }
    };

    // If the client disconnects (closed tab, seeked away), stop reading.
    req.on('close', () => reader.cancel().catch(() => {}));
    pump();
  } catch (err) {
    if (!res.headersSent) {
      res.status(502).json({ error: 'Upstream stream failed', detail: String(err) });
    }
  }
}
