# Installation Guide

## Prerequisites

- Node.js 18 or later (`node -v`)
- npm 9+ (ships with Node 18)
- A free [Appwrite Cloud](https://cloud.appwrite.io) account (or a self-hosted Appwrite instance ≥ 1.5)

## 1. Get the code

If you received this project as a zip/folder, just `cd` into it. Otherwise clone your repository:

```bash
git clone <your-repo-url>
cd mainframe-mockup-studio
```

## 2. Install dependencies

```bash
npm install
```

This installs both the app dependencies (React, Konva, Appwrite SDK, etc.) and dev dependencies, including `node-appwrite` used only by the local provisioning script.

## 3. Create your Appwrite project

Follow [docs/APPWRITE_SETUP.md](./APPWRITE_SETUP.md) to create an Appwrite Cloud project, grab your **Project ID**, and generate a **server API key**. This takes about 5 minutes.

## 4. Configure environment variables

```bash
cp .env.example .env
```

Open `.env` and fill in:

```
VITE_APPWRITE_ENDPOINT=https://cloud.appwrite.io/v1
VITE_APPWRITE_PROJECT_ID=<your project id>
APPWRITE_API_KEY=<your server api key>   # only used by scripts/setup-appwrite.mjs, never shipped to the browser
```

The other variables have sensible defaults (collection/bucket IDs) and can be left as-is. See [docs/ENVIRONMENT_VARIABLES.md](./ENVIRONMENT_VARIABLES.md) for the full reference.

## 5. Provision the backend

```bash
npm run setup:appwrite
```

This script is idempotent and safe to re-run. It creates:
- 1 database
- 6 collections (`projects`, `mockups`, `images`, `downloads`, `favorites`, `activity_logs`) with all attributes and indexes
- 3 storage buckets (`artwork_uploads`, `project_thumbnails`, `exports`)

## 6. Enable authentication methods

In the Appwrite Console → **Auth** → **Settings**:
- Enable **Email/Password**
- Enable **Google** OAuth2 provider (add your Google OAuth Client ID/Secret — see APPWRITE_SETUP.md)

## 7. Run the dev server

```bash
npm run dev
```

Visit http://localhost:5173, sign up, and start creating mockups.

## 8. Build for production

```bash
npm run build
npm run preview   # sanity-check the production build locally
```

See [docs/DEPLOYMENT.md](./DEPLOYMENT.md) for hosting instructions.

## Troubleshooting

| Symptom | Fix |
|---|---|
| Blank page + console warning about missing env vars | Confirm `.env` exists (not just `.env.example`) and restart `npm run dev` |
| `setup:appwrite` fails with 401 | Your `APPWRITE_API_KEY` is missing/incorrect or lacks `databases.write` / `buckets.write` scopes |
| Google login redirects to an error page | Confirm the OAuth redirect URL in Google Cloud Console matches your Appwrite OAuth callback exactly, and that `VITE_APP_URL` matches the URL you're actually running on |
| Uploaded images don't appear | Check the bucket's allowed file extensions/size in the Appwrite Console match `docs/APPWRITE_SETUP.md` |
