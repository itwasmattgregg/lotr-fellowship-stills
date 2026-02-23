/**
 * TRMNL Plugin Management URL handler
 * See: https://docs.trmnl.com/go/plugin-marketplace/plugin-management-flow
 *
 * TRMNL redirects users here with ?uuid=... so they can "manage" the plugin.
 * This plugin has no config to change; we show a simple page with a link back to TRMNL.
 * Appending ?force_refresh=true to the return link triggers a screen refresh and toast in TRMNL.
 */
function escapeHtml(s) {
  return String(s)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export default function handler(req, res) {
  const uuid = req.query.uuid || '';
  const uuidHtml = uuid ? `<p class="muted">Instance: <code>${escapeHtml(uuid)}</code></p>` : '';

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.status(200).send(`
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>LOTR Fellowship Stills – Plugin</title>
  <style>
    * { box-sizing: border-box; }
    body { font-family: system-ui, sans-serif; max-width: 420px; margin: 2rem auto; padding: 0 1rem; color: #1a1a1a; line-height: 1.5; }
    a { color: #0d6efd; }
    .btn { display: inline-block; margin-top: 1rem; padding: 0.5rem 1rem; background: #0d6efd; color: #fff; text-decoration: none; border-radius: 6px; }
    .btn:hover { background: #0b5ed7; }
    .muted { font-size: 0.875rem; color: #666; margin-top: 1.5rem; }
  </style>
</head>
<body>
  <h1>LOTR Fellowship Stills</h1>
  <p>This plugin shows a random still from <em>The Lord of the Rings: The Fellowship of the Ring</em> on your TRMNL display. There’s nothing to configure.</p>
  <a href="https://trmnl.com/plugin_settings?force_refresh=true" class="btn">Back to TRMNL</a>
  <p class="muted">Tip: Use “Back to TRMNL” to return and trigger a screen refresh.</p>
  ${uuidHtml}
</body>
</html>
  `.trim());
}
