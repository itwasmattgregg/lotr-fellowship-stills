/**
 * TRMNL Uninstallation Webhook
 * TRMNL POSTs here when a user removes your plugin.
 * This endpoint just acknowledges the request (200 OK); no processing required.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  return res.status(200).json({ ok: true });
}
