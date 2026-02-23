/**
 * TRMNL Plugin Markup API
 * Returns JSON with HTML markup that displays a random LOTR still from GitHub Pages.
 * Deploy to Vercel and set GITHUB_PAGES_BASE_URL to your stills site (e.g. https://itwasmattgregg.github.io/lotr-fellowship-stills).
 */

const GITHUB_PAGES_BASE = process.env.GITHUB_PAGES_BASE_URL || 'https://itwasmattgregg.github.io/lotr-fellowship-stills';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function imageMarkup(imageUrl) {
  const img = `<img src="${imageUrl}" alt="LOTR still" style="width:100%;height:100%;object-fit:contain;" />`;
  return {
    markup: `<div class="view view--full"><div class="layout"><div class="columns"><div class="column"><div class="content-element content content--center">${img}</div></div></div></div></div>`,
    markup_half_horizontal: `<div class="view view--half_horizontal"><div class="content-element content content--center">${img}</div></div>`,
    markup_half_vertical: `<div class="view view--half_vertical"><div class="content-element content content--center">${img}</div></div>`,
    markup_quadrant: `<div class="view view--quadrant"><div class="content-element content content--center">${img}</div></div>`,
    shared: '',
  };
}

export default async function handler(req, res) {
  res.setHeader('Content-Type', 'application/json');

  let filenames = [];
  try {
    const base = GITHUB_PAGES_BASE.replace(/\/$/, '');
    const manifestUrl = `${base}/stills.json`;
    const r = await fetch(manifestUrl, { cache: 'no-store' });
    if (!r.ok) {
      console.error('Manifest fetch failed', r.status, manifestUrl);
      return res.status(500).json({
        markup: '<div class="view view--full"><div class="layout"><p>Could not load stills. Set GITHUB_PAGES_BASE_URL and ensure stills.json is deployed.</p></div></div>',
        markup_half_horizontal: '<div class="view view--half_horizontal"><p>Error</p></div>',
        markup_half_vertical: '<div class="view view--half_vertical"><p>Error</p></div>',
        markup_quadrant: '<div class="view view--quadrant"><p>Error</p></div>',
        shared: '',
      });
    }
    filenames = await r.json();
  } catch (e) {
    console.error('Manifest error', e);
    return res.status(500).json({
      markup: '<div class="view view--full"><div class="layout"><p>Failed to load stills list.</p></div></div>',
      markup_half_horizontal: '<div class="view view--half_horizontal"><p>Error</p></div>',
      markup_half_vertical: '<div class="view view--half_vertical"><p>Error</p></div>',
      markup_quadrant: '<div class="view view--quadrant"><p>Error</p></div>',
      shared: '',
    });
  }

  if (!Array.isArray(filenames) || filenames.length === 0) {
    return res.status(500).json({
      markup: '<div class="view view--full"><div class="layout"><p>No stills in manifest.</p></div></div>',
      markup_half_horizontal: '<div class="view view--half_horizontal"><p>Error</p></div>',
      markup_half_vertical: '<div class="view view--half_vertical"><p>Error</p></div>',
      markup_quadrant: '<div class="view view--quadrant"><p>Error</p></div>',
      shared: '',
    });
  }

  const base = GITHUB_PAGES_BASE.replace(/\/$/, '');
  const chosen = pickRandom(filenames);
  const imageUrl = `${base}/${encodeURIComponent(chosen)}`;
  const body = imageMarkup(imageUrl);
  return res.status(200).json(body);
}
