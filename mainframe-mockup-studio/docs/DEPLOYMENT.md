# Deployment Guide

Mainframe Mockup Studio is a static single-page app (Vite build output) that talks directly to Appwrite Cloud — there's no server to deploy. You can host the built `dist/` folder anywhere that serves static files.

## Build

```bash
npm run build
```

Output goes to `dist/`. Preview it locally with `npm run preview`.

## Option A: Vercel

1. Import the repository in Vercel.
2. Framework preset: **Vite**.
3. Build command: `npm run build` — Output directory: `dist`.
4. Add environment variables (from `.env`) under **Settings → Environment Variables**, using your production `VITE_APP_URL`.
5. Deploy. Add the resulting domain as a **Web platform** in Appwrite (see `docs/APPWRITE_SETUP.md`) and as an authorized redirect URI for Google OAuth.
6. Add a `vercel.json` rewrite so client-side routes (e.g. `/dashboard`) don't 404 on refresh:

```json
{
  "rewrites": [{ "source": "/(.*)", "destination": "/index.html" }]
}
```

## Option B: Netlify

1. New site from Git → build command `npm run build`, publish directory `dist`.
2. Add environment variables in **Site settings → Environment variables**.
3. Add a `public/_redirects` file (or `netlify.toml`) for SPA routing:

```
/*  /index.html  200
```

## Option C: Cloudflare Pages

1. Create a Pages project from your Git repo.
2. Build command: `npm run build` — Output directory: `dist`.
3. Add environment variables under **Settings → Environment variables**.
4. Cloudflare Pages handles SPA fallback automatically for a Vite build; if you see 404s on refresh, add a `_redirects` file identical to the Netlify one above.

## Option D: Any static host / CDN / Docker

Since the build is just static files:

```bash
npm run build
# serve dist/ with any static file server, e.g.:
npx serve dist
```

For Docker, a minimal `nginx` image works:

```dockerfile
FROM node:20-alpine AS build
WORKDIR /app
COPY . .
RUN npm ci && npm run build

FROM nginx:alpine
COPY --from=build /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
```

```nginx
# nginx.conf
server {
  listen 80;
  root /usr/share/nginx/html;
  location / {
    try_files $uri $uri/ /index.html;
  }
}
```

## Post-deploy checklist

- [ ] Production domain added as a **Web platform** in Appwrite Console → Overview
- [ ] Production domain added as an authorized redirect URI in Google Cloud Console (for OAuth)
- [ ] `VITE_APP_URL` environment variable set to the exact production URL (protocol + domain, no trailing slash)
- [ ] SMTP configured in Appwrite for branded verification/recovery emails (optional but recommended)
- [ ] Ran `npm run setup:appwrite` against the **production** Appwrite project (or reused the same project as dev — either is fine, just make sure the env vars point at the right one)
- [ ] Smoke test: sign up, verify email, create a project, upload artwork, save, export PNG
