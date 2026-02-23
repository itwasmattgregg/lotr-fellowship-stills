# LOTR Fellowship Stills – TRMNL app

This folder contains a small serverless app for [TRMNL](https://trmnl.com) that shows a **random LOTR still** from your GitHub Pages-hosted images on each screen refresh.

## How it works

1. **GitHub Pages** serves your stills and a manifest (`stills.json`) from this repo.
2. **This app** (deployed on Vercel) exposes a **Plugin Markup URL** that TRMNL calls when it generates a screen.
3. On each request, the app fetches `stills.json` from your GitHub Pages URL, picks a random filename, and returns TRMNL markup that displays that image.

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

3. Set the environment variable in the Vercel dashboard (Project → Settings → Environment Variables):
   - **Name:** `GITHUB_PAGES_BASE_URL`
   - **Value:** Your GitHub Pages base URL, e.g. `https://itwasmattgregg.github.io/lotr-fellowship-stills`  
   No trailing slash.

4. Redeploy so the env is picked up. Your **Plugin Markup URL** will be:
   ```text
   https://YOUR_VERCEL_PROJECT.vercel.app/api/markup
   ```

## Create the TRMNL plugin

1. Go to [TRMNL – Create plugin](https://trmnl.com/plugins/my/new).

2. Fill in:
   - **Name:** e.g. `LOTR Fellowship Stills`
   - **Description:** e.g. `Random stills from The Lord of the Rings: The Fellowship of the Ring`
   - **Icon:** Any small PNG you like (e.g. a frame or LOTR-themed image).
   - **Plugin Markup URL:** `https://YOUR_VERCEL_PROJECT.vercel.app/api/markup`
   - **Installation URL:** A page that explains the plugin (can be this repo’s GitHub Pages URL or a simple “no setup needed” page).
   - **Plugin Management URL:** Same or a page where you describe the plugin.
   - **Installation / Uninstallation Webhook URLs:** Optional; leave blank if you don’t need them.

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
