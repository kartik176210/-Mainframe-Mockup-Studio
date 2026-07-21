# Mainframe Mockup Studio

A production-ready, Canva/Smartmockups/Placeit-style **packaging mockup generator**. Upload your logo, label, or artwork and instantly preview it on realistic product mockups — boxes, bottles, cans, apparel, and more — then drag, resize, rotate, and export in HD.

Built with **React 19 + TypeScript + Vite + Tailwind CSS** on the frontend and **Appwrite Cloud** (Auth, Databases, Storage, Realtime) on the backend — no custom Node/Express server required.

![Editor preview](public/mockups/box.svg)

## ✨ Features

- **Auth**: email/password signup & login, Google OAuth, email verification, forgot/reset password, protected routes
- **Dashboard**: recent projects, total projects, downloads, storage used
- **Mockup library**: 10 categories (box, bottle, coffee cup, shopping bag, pouch, can, cosmetic jar, t-shirt, notebook, business card), search, category filter, favorites
- **Editor**: Konva-powered canvas — upload artwork, drag, resize, rotate, flip, opacity, layer visibility/lock/duplicate/delete, undo/redo, zoom in/out/fit/reset, artwork constrained to the printable area
- **Projects**: create, rename, duplicate, delete, auto-save (every 30s) + manual save (Ctrl/Cmd+S)
- **Export**: PNG, JPG, HD resolution, transparent PNG
- **Profile**: name, email, password change, theme (light/dark), delete account
- **Dark mode**, smooth animations (Framer Motion), fully responsive (desktop/tablet/mobile)

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | React 19, TypeScript, Vite, Tailwind CSS |
| Routing | React Router v6 |
| Animation | Framer Motion |
| Data fetching | TanStack React Query |
| Forms | React Hook Form + Zod |
| Canvas | Konva.js + React Konva |
| Icons | Lucide React |
| Notifications | React Hot Toast |
| Backend | Appwrite Cloud (Auth, Databases, Storage, Realtime) |

No Express, no custom Node backend — Appwrite is the entire backend.

## 🚀 Quick Start

```bash
# 1. Install dependencies
npm install

# 2. Configure environment
cp .env.example .env
# fill in VITE_APPWRITE_ENDPOINT / VITE_APPWRITE_PROJECT_ID / APPWRITE_API_KEY (see docs/APPWRITE_SETUP.md)

# 3. Provision the Appwrite backend (database, collections, storage buckets)
npm run setup:appwrite

# 4. Run the app
npm run dev
```

Open http://localhost:5173.

Full guides:
- [Installation Guide](docs/INSTALLATION.md)
- [Appwrite Setup](docs/APPWRITE_SETUP.md)
- [Environment Variables](docs/ENVIRONMENT_VARIABLES.md)
- [Folder Structure](docs/FOLDER_STRUCTURE.md)
- [Deployment Guide](docs/DEPLOYMENT.md)

## 📂 Project Structure (short version)

```
src/
  components/   ui, layout, editor, mockups, dashboard components
  context/      Auth + Theme React contexts
  hooks/        useAuth, useProjects, useFavorites, useUndoRedo, ...
  lib/          appwrite.ts (client + service wrappers), utils.ts
  data/         mockupCatalog.ts (10 mockup templates)
  pages/        route-level pages (Dashboard, Editor, Library, ...)
  types/        shared TypeScript types
scripts/
  setup-appwrite.mjs   # provisions your Appwrite Cloud project
public/mockups/        # SVG mockup base templates
```

See [docs/FOLDER_STRUCTURE.md](docs/FOLDER_STRUCTURE.md) for the full tree.

## 🎨 About the mockup artwork

The 10 mockup templates ship as clean, original SVG illustrations (`public/mockups/*.svg`) rather than photographed stock mockups, so the project runs immediately with **zero external image dependencies or licensing concerns**. Each SVG defines a `printableArea` (see `src/data/mockupCatalog.ts`) that the editor uses to constrain uploaded artwork. Swapping in photographic mockups later is just a matter of replacing the `previewSrc` and printable-area coordinates per template — no other code changes required.

## 🔐 Security notes

- All user-owned documents (projects, images, downloads, favorites, activity logs) are created with per-document Appwrite permissions scoped to `Role.user(ownerId)` — no user can read another user's data.
- Storage buckets restrict file extensions and max size at the bucket level.
- All forms are validated client-side with Zod; Appwrite also enforces attribute-level validation server-side.
- Account deletion is a two-step flow: the client marks the account for deletion and destroys all sessions; see [docs/APPWRITE_SETUP.md](docs/APPWRITE_SETUP.md#account-deletion) for the optional server-side Appwrite Function that performs the hard delete.

## 📄 License

MIT — use this as a starting point for your own product.
