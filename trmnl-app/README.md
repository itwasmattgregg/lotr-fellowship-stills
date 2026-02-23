# LOTR Fellowship Stills – TRMNL app

This folder contains a small serverless app for [TRMNL](https://trmnl.com) that shows a **random LOTR still** from your GitHub Pages-hosted images on each screen refresh.

## How it works

1. **GitHub Pages** serves your stills and a manifest (`stills.json`) from this repo.
2. **This app** (deployed on Vercel) exposes a **Plugin Markup URL** that TRMNL calls when it generates a screen.
3. On each request, the app fetches `stills.json` from your GitHub Pages URL, picks a random filename, and returns TRMNL markup that displays that image.

### Installation flow (TRMNL)

When a user installs your plugin, TRMNL follows the [Plugin Installation Flow](https://docs.trmnl.com/go/plugin-marketplace/plugin-installation-flow):

1. TRMNL sends the user to your **Installation URL** with `token` and `installation_callback_url` (query params).
2. Your server (`/api/install`) exchanges that token for an `access_token` via `POST https://trmnl.com/oauth/token` (using your plugin’s `client_id` and `client_secret`).
3. Your server redirects the user to `installation_callback_url` (back to TRMNL).
4. TRMNL then POSTs to your **Installation Success Webhook** with user data and the access token.

### Polling endpoint (optional)

**GET `/api/random`** — Returns JSON with a random still URL. Useful for other clients (scripts, other apps) that just need the image URL.

- **Success (200):** `{ "imageUrl": "https://.../output_042.png", "filename": "output_042.png" }`
- **Error (500):** `{ "error": "...", "imageUrl": null }`

Response is not cached so each request gets a new random still.

## Deploy the markup API (Vercel)

1. Install [Vercel CLI](https://vercel.com/docs/cli) and log in:
   ```bash
   npm i -g vercel
   vercel login
   ```

2. From the **repo root** (not inside `trmnl-app`), deploy the API:
   ```bash
   vercel --cwd trmnl-app
   ```
   Or link the `trmnl-app` folder as its own Vercel project and deploy.

3. Set environment variables in the Vercel dashboard (Project → Settings → Environment Variables):
   - **GITHUB_PAGES_BASE_URL** — Your GitHub Pages base URL, e.g. `https://itwasmattgregg.github.io/lotr-fellowship-stills` (no trailing slash).
   - **TRMNL_CLIENT_ID** and **TRMNL_CLIENT_SECRET** — Required for the [plugin installation flow](https://docs.trmnl.com/go/plugin-marketplace/plugin-installation-flow). You get these when you create your plugin in TRMNL (e.g. in plugin settings or the developer dashboard).

4. Redeploy so env vars are picked up. Your URLs will be:
   ```text
   Plugin Markup URL:    https://YOUR_VERCEL_PROJECT.vercel.app/api/markup
   Random still (polling): https://YOUR_VERCEL_PROJECT.vercel.app/api/random  → JSON { "imageUrl", "filename" }
   Installation URL:    https://YOUR_VERCEL_PROJECT.vercel.app/api/install
   Plugin Management URL: https://YOUR_VERCEL_PROJECT.vercel.app/api/manage
   Installation Success Webhook: https://YOUR_VERCEL_PROJECT.vercel.app/api/webhooks/installation-success
   Uninstallation Webhook:       https://YOUR_VERCEL_PROJECT.vercel.app/api/webhooks/uninstall
   ```

## Create the TRMNL plugin

1. Go to [TRMNL – Create plugin](https://trmnl.com/plugins/my/new).

2. Fill in:
   - **Name:** e.g. `LOTR Fellowship Stills`
   - **Description:** e.g. `Random stills from The Lord of the Rings: The Fellowship of the Ring`
   - **Icon:** Use the included `icon.svg` (or export to PNG).
   - **Plugin Markup URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/markup`
   - **Installation URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/install` — Required. When a user installs the plugin, TRMNL sends them here with a `token` and `installation_callback_url`. This app exchanges the token for an access token and redirects back to TRMNL ([installation flow](https://docs.trmnl.com/go/plugin-marketplace/plugin-installation-flow)).
   - **Plugin Management URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/manage` — When users choose “Manage” for this plugin, TRMNL sends them here with `?uuid=...` ([management flow](https://docs.trmnl.com/go/plugin-marketplace/plugin-management-flow)). This app serves a short page with a “Back to TRMNL” link (with `?force_refresh=true` so the screen refreshes when they return).
   - **Installation Success Webhook URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/webhooks/installation-success`
   - **Uninstallation Webhook URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/webhooks/uninstall`
   - After creating the plugin, copy the **client_id** and **client_secret** TRMNL gives you into your Vercel env vars as `TRMNL_CLIENT_ID` and `TRMNL_CLIENT_SECRET`, then redeploy.

3. Save. Then in the TRMNL app, add your new plugin to a playlist. Each time TRMNL refreshes the screen, it will call your markup URL and show a random still.

## Regenerating the still list

If you add or remove PNGs in the repo, regenerate the manifest from the repo root:

```bash
node scripts/generate-stills-json.js
```

Commit and push the updated `stills.json` so GitHub Pages serves the new list.

## GitHub Pages

- Enable GitHub Pages for this repo (e.g. from the `main` branch, root or `/docs`).
- Ensure both the PNG files and `stills.json` are in the deployed output (root is fine).
- Use that base URL as `GITHUB_PAGES_BASE_URL` in Vercel (e.g. `https://<username>.github.io/lotr-fellowship-stills`).
