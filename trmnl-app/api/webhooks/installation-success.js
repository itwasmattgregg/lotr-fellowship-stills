/**
 * TRMNL Installation Success Webhook
 * TRMNL POSTs here when a user successfully installs your plugin.
 * This endpoint just acknowledges the request (200 OK); no processing required.
 */
export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }
  // Optional: log body if you ever want to inspect it (e.g. user_uuid, plugin instance name)
  // console.log('TRMNL installation success', req.body);
  return res.status(200).json({ ok: true });
}
