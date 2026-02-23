/**
 * TRMNL Plugin Installation URL handler
 * See: https://docs.trmnl.com/go/plugin-marketplace/plugin-installation-flow
 *
 * When a user installs your plugin, TRMNL redirects them here with token and
 * installation_callback_url. We exchange the token for an access_token, then
 * redirect the user back to TRMNL via installation_callback_url.
 *
 * Requires env: TRMNL_CLIENT_ID, TRMNL_CLIENT_SECRET (from your TRMNL plugin settings).
 */
export default async function handler(req, res) {
  if (req.method !== 'GET') {
    return res.status(405).send('Method not allowed');
  }

  const code = req.query.token ?? req.query.code;
  const callbackUrl = req.query.installation_callback_url;

  if (!callbackUrl) {
    return res.status(400).send('Missing installation_callback_url');
  }

  const clientId = process.env.TRMNL_CLIENT_ID;
  const clientSecret = process.env.TRMNL_CLIENT_SECRET;

  if (!clientId || !clientSecret) {
    const errUrl = new URL(callbackUrl);
    errUrl.searchParams.set('error', 'server_config');
    errUrl.searchParams.set('error_description', 'Plugin missing TRMNL_CLIENT_ID or TRMNL_CLIENT_SECRET');
    return res.redirect(302, errUrl.toString());
  }

  if (!code) {
    const errUrl = new URL(callbackUrl);
    errUrl.searchParams.set('error', 'invalid_request');
    errUrl.searchParams.set('error_description', 'Missing token/code');
    return res.redirect(302, errUrl.toString());
  }

  try {
    const body = new URLSearchParams({
      code,
      client_id: clientId,
      client_secret: clientSecret,
      grant_type: 'authorization_code',
    });

    const tokenRes = await fetch('https://trmnl.com/oauth/token', {
      method: 'POST',
      headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
      body: body.toString(),
    });

    if (!tokenRes.ok) {
      const errText = await tokenRes.text();
      const errUrl = new URL(callbackUrl);
      errUrl.searchParams.set('error', 'token_exchange_failed');
      errUrl.searchParams.set('error_description', errText.slice(0, 200));
      return res.redirect(302, errUrl.toString());
    }

    // Success: TRMNL returns access_token; we just need to send the user back.
    return res.redirect(302, callbackUrl);
  } catch (e) {
    const errUrl = new URL(callbackUrl);
    errUrl.searchParams.set('error', 'server_error');
    errUrl.searchParams.set('error_description', (e && e.message) || 'Token exchange failed');
    return res.redirect(302, errUrl.toString());
  }
}
