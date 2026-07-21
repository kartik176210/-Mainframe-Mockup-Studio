# Environment Variables

Copy `.env.example` to `.env` and fill in the values below. All `VITE_*` variables are bundled into the client and are therefore public — never put secrets in them. `APPWRITE_API_KEY` is the only sensitive value and is used exclusively by the local/CI provisioning script (`scripts/setup-appwrite.mjs`), never by the browser app.

| Variable | Required | Description | Example |
|---|---|---|---|
| `VITE_APPWRITE_ENDPOINT` | ✓ | Your Appwrite API endpoint | `https://cloud.appwrite.io/v1` |
| `VITE_APPWRITE_PROJECT_ID` | ✓ | Appwrite project ID | `671a2b...` |
| `VITE_APPWRITE_DATABASE_ID` | ✓ | Database ID (created by the setup script) | `mockup_studio_db` |
| `VITE_APPWRITE_COLLECTION_PROJECTS` | ✓ | Projects collection ID | `projects` |
| `VITE_APPWRITE_COLLECTION_MOCKUPS` | ✓ | Mockups collection ID | `mockups` |
| `VITE_APPWRITE_COLLECTION_IMAGES` | ✓ | Images collection ID | `images` |
| `VITE_APPWRITE_COLLECTION_DOWNLOADS` | ✓ | Downloads collection ID | `downloads` |
| `VITE_APPWRITE_COLLECTION_FAVORITES` | ✓ | Favorites collection ID | `favorites` |
| `VITE_APPWRITE_COLLECTION_ACTIVITY_LOGS` | ✓ | Activity logs collection ID | `activity_logs` |
| `VITE_APPWRITE_BUCKET_ARTWORK` | ✓ | Bucket ID for uploaded artwork | `artwork_uploads` |
| `VITE_APPWRITE_BUCKET_THUMBNAILS` | ✓ | Bucket ID for project thumbnails | `project_thumbnails` |
| `VITE_APPWRITE_BUCKET_EXPORTS` | ✓ | Bucket ID reserved for server-rendered exports | `exports` |
| `VITE_APP_URL` | ✓ | Public URL the app is served from (used for OAuth/verification/recovery redirects) | `http://localhost:5173` in dev, `https://mockups.yourapp.com` in prod |
| `APPWRITE_API_KEY` | Only for `npm run setup:appwrite` | Server API key with Databases + Storage write scopes | never exposed to the client |

## Per-environment values

- **Local development**: `VITE_APP_URL=http://localhost:5173`
- **Production**: set `VITE_APP_URL` to your real deployed URL, and make sure that exact URL is registered as a Web platform in Appwrite (see APPWRITE_SETUP.md) and as an authorized redirect URI in Google Cloud Console for OAuth.

Most hosting providers (Vercel, Netlify, Cloudflare Pages) let you set these as project-level environment variables in their dashboard — set them there for production builds rather than committing a `.env` file.
