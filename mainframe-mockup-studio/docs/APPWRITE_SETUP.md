# Appwrite Setup Guide

Mainframe Mockup Studio uses **Appwrite Cloud** for authentication, database, storage, and realtime — there is no custom backend server.

## 1. Create a project

1. Go to https://cloud.appwrite.io and sign up / log in.
2. Click **Create Project**, name it "Mainframe Mockup Studio".
3. Copy the **Project ID** shown in the project overview — this goes in `VITE_APPWRITE_PROJECT_ID`.
4. Your endpoint is `https://cloud.appwrite.io/v1` unless you're self-hosting.

## 2. Add a Web platform

Appwrite blocks requests from origins it doesn't recognize.

1. In your project, go to **Overview** → **Add Platform** → **Web app**.
2. Name: `Mainframe Mockup Studio (Web)`.
3. Hostname: `localhost` for local dev. Add another platform entry later for your production domain (e.g. `mockups.yourapp.com`).

## 3. Create a server API key (for the provisioning script only)

1. Go to **Overview** → **Integrations** → **API Keys** → **Create API Key**.
2. Name: `setup-script`.
3. Scopes: at minimum `databases.read`, `databases.write`, `buckets.read`, `buckets.write`, `collections.write`, `attributes.write`, `indexes.write` (or select "Databases" and "Storage" scope groups entirely).
4. Copy the generated key into `.env` as `APPWRITE_API_KEY`. **Never commit this key or expose it to the browser** — it's used exclusively by `scripts/setup-appwrite.mjs`, which runs on your machine/CI, not in the client bundle.

## 4. Run the provisioning script

```bash
npm run setup:appwrite
```

This creates the database, all 6 collections with their attributes/indexes, and the 3 storage buckets automatically (see `scripts/setup-appwrite.mjs` for exact fields). Re-running it is safe — existing resources are skipped.

If you prefer to configure everything by hand in the Console instead, use the schema reference below.

## 5. Enable Email/Password authentication

**Auth** → **Settings** → under **Auth methods**, toggle **Email/Password** on. It's on by default in new projects.

## 6. Enable Google OAuth

1. In [Google Cloud Console](https://console.cloud.google.com/apis/credentials), create an **OAuth 2.0 Client ID** (Web application).
2. Authorized redirect URI: `https://cloud.appwrite.io/v1/account/sessions/oauth2/callback/google/<YOUR_PROJECT_ID>` (Appwrite shows you this exact URL in the next step — copy it from there to be safe).
3. In Appwrite Console → **Auth** → **Settings** → **OAuth2 Providers** → **Google**, paste your Client ID and Client Secret, then enable it.

## 7. Email templates & sender (recommended)

By default, Appwrite Cloud sends verification/recovery emails from an Appwrite domain, which works out of the box for development. For production, go to **Auth** → **Settings** → **SMTP** to configure your own sender (e.g. via SendGrid/Postmark) so emails don't land in spam and match your brand.

## Database schema reference

Database ID: `mockup_studio_db` (configurable via `VITE_APPWRITE_DATABASE_ID`)

### `projects`
| Attribute | Type | Required | Notes |
|---|---|---|---|
| ownerId | string(64) | ✓ | Appwrite user ID |
| name | string(256) | ✓ | |
| mockupId | string(64) | ✓ | references a catalog entry in `src/data/mockupCatalog.ts` |
| mockupCategory | string(64) | ✓ | |
| thumbnailFileId | string(64) | | file ID in `project_thumbnails` bucket |
| thumbnailUrl | string(512) | | |
| layersJson | string(100000) | ✓ | serialized `ArtworkLayer[]` |
| lastEditedAt | datetime | ✓ | |

Indexes: `idx_owner` (key: ownerId), `idx_owner_lastEdited` (key: ownerId, lastEditedAt)
Permissions: document-level, `Role.user(ownerId)` read/update/delete set at creation time.

### `mockups`
Optional server-side mirror of the built-in catalog (useful if you later want admin-managed/premium templates instead of the static `mockupCatalog.ts`). Public read.

### `images`
Tracks every uploaded artwork file (for storage-used calculations and reuse across projects). Owner-scoped permissions.

### `downloads`
One document per export, used for the dashboard's download count. Owner-scoped permissions.

### `favorites`
Unique index on `(ownerId, mockupId)` prevents duplicate favorites.

### `activity_logs`
Append-only audit trail (`project_created`, `project_saved`, `mockup_downloaded`, etc.) shown nowhere in the UI by default but available for a future "activity feed".

## Storage buckets

| Bucket ID | Purpose | Allowed types | Max size |
|---|---|---|---|
| `artwork_uploads` | User-uploaded logos/labels/art | png, jpg, jpeg, svg | 15 MB |
| `project_thumbnails` | Auto-generated project preview thumbnails | png, jpg, jpeg | 5 MB |
| `exports` | Reserved for server-rendered HD exports if you add an Appwrite Function for server-side rendering later | png, jpg, jpeg | 25 MB |

Files are uploaded with per-file permissions (`Role.user(ownerId)` read/delete) so users can only access their own uploads.

## Account deletion

The Appwrite client SDK cannot hard-delete a user account (this requires the server SDK and a privileged API key). The Profile page's "Delete account" flow:

1. Sets an `deletionRequested` preference on the account and destroys all sessions immediately (client-side, no extra setup needed).
2. For a true hard delete, deploy a small **Appwrite Function** (Node runtime) triggered on a schedule or via an admin panel, using `node-appwrite`'s `Users.delete(userId)` plus cleanup of the user's documents/files. A starter function:

```js
// functions/delete-account/src/main.js
import { Client, Users, Databases, Query } from 'node-appwrite';

export default async ({ req, res, log }) => {
  const client = new Client()
    .setEndpoint(process.env.APPWRITE_FUNCTION_API_ENDPOINT)
    .setProject(process.env.APPWRITE_FUNCTION_PROJECT_ID)
    .setKey(process.env.APPWRITE_API_KEY);

  const users = new Users(client);
  const databases = new Databases(client);
  const { userId } = JSON.parse(req.body || '{}');

  // Delete the user's documents/files here, then:
  await users.delete(userId);

  return res.json({ success: true });
};
```

Deploy this via the Appwrite Console → **Functions**, and trigger it from a privileged context (e.g. a scheduled sweep of accounts with `deletionRequested: true` in prefs) since it requires a server API key that must never reach the browser.
