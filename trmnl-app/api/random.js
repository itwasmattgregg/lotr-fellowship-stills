/**
 * Polling endpoint: returns JSON with a random LOTR still image URL.
 * GET /api/random → { "imageUrl": "https://.../output_042.png", "filename": "output_042.png" }
 * Uses the same GITHUB_PAGES_BASE_URL and stills.json manifest as the markup API.
 */
const GITHUB_PAGES_BASE = process.env.GITHUB_PAGES_BASE_URL || 'https://itwasmattgregg.github.io/lotr-fellowship-stills';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');
  res.setHeader('Cache-Control', 'no-store, max-age=0');

  let filenames = [];
  try {
    const base = GITHUB_PAGES_BASE.replace(/\/$/, '');
    const r = await fetch(`${base}/stills.json`, { cache: 'no-store' });
    if (!r.ok) {
      return res.status(500).json({ error: 'Could not load stills manifest', imageUrl: null });
    }
    filenames = await r.json();
  } catch (e) {
    console.error('Manifest error', e);
    return res.status(500).json({ error: 'Failed to load stills list', imageUrl: null });
  }

  if (!Array.isArray(filenames) || filenames.length === 0) {
    return res.status(500).json({ error: 'No stills in manifest', imageUrl: null });
  }

  const base = GITHUB_PAGES_BASE.replace(/\/$/, '');
  const filename = pickRandom(filenames);
  const imageUrl = `${base}/${encodeURIComponent(filename)}`;

  return res.status(200).json({ imageUrl, filename });
}
