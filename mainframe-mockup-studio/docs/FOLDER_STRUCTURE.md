# Folder Structure

```
mainframe-mockup-studio/
├── .env.example                 # Environment variable template
├── docs/                        # Documentation (this folder)
├── public/
│   └── mockups/                 # 10 SVG base mockup templates (box.svg, bottle.svg, ...)
├── scripts/
│   └── setup-appwrite.mjs       # Provisions Appwrite database/collections/buckets
├── src/
│   ├── components/
│   │   ├── ui/                  # Generic design-system primitives
│   │   │   ├── Button.tsx
│   │   │   ├── Card.tsx
│   │   │   ├── Dropdown.tsx
│   │   │   ├── Input.tsx
│   │   │   ├── Modal.tsx
│   │   │   ├── ProtectedRoute.tsx
│   │   │   ├── Skeleton.tsx
│   │   │   ├── Spinner.tsx
│   │   │   └── ThemeToggle.tsx
│   │   ├── layout/               # App shell
│   │   │   ├── AuthLayout.tsx
│   │   │   ├── DashboardLayout.tsx
│   │   │   ├── Navbar.tsx
│   │   │   └── Sidebar.tsx
│   │   ├── mockups/               # Mockup library components
│   │   │   ├── CategoryFilter.tsx
│   │   │   ├── MockupCard.tsx
│   │   │   └── MockupGrid.tsx
│   │   ├── editor/                # Konva editor components
│   │   │   ├── ArtworkUploader.tsx
│   │   │   ├── EditorCanvas.tsx
│   │   │   ├── LayerPanel.tsx
│   │   │   ├── PropertiesPanel.tsx
│   │   │   ├── Toolbar.tsx
│   │   │   └── ZoomControls.tsx
│   │   └── dashboard/              # Dashboard widgets
│   │       ├── RecentProjects.tsx
│   │       └── StatCard.tsx
│   ├── context/
│   │   ├── AuthContext.tsx        # Appwrite session state
│   │   └── ThemeContext.tsx       # Light/dark theme state
│   ├── data/
│   │   └── mockupCatalog.ts       # 10 mockup templates + printable-area definitions
│   ├── hooks/
│   │   ├── useActivityLog.ts
│   │   ├── useAuth.ts
│   │   ├── useDashboardStats.ts
│   │   ├── useDebounce.ts
│   │   ├── useFavorites.ts
│   │   ├── useProjects.ts
│   │   ├── useTheme.ts
│   │   └── useUndoRedo.ts         # Generic history stack used by the editor
│   ├── lib/
│   │   ├── appwrite.ts            # Appwrite client + auth/storage/realtime services
│   │   ├── queryClient.ts         # React Query configuration
│   │   └── utils.ts               # cn(), formatBytes(), formatRelativeTime(), ...
│   ├── pages/
│   │   ├── auth/
│   │   │   ├── ForgotPassword.tsx
│   │   │   ├── Login.tsx
│   │   │   ├── ResetPassword.tsx
│   │   │   ├── Signup.tsx
│   │   │   └── VerifyEmail.tsx
│   │   ├── Dashboard.tsx
│   │   ├── Editor.tsx             # The main mockup editor page
│   │   ├── Favorites.tsx
│   │   ├── Landing.tsx
│   │   ├── MockupLibrary.tsx
│   │   ├── NotFound.tsx
│   │   ├── Profile.tsx
│   │   └── Projects.tsx
│   ├── types/
│   │   └── index.ts               # Shared TypeScript types
│   ├── App.tsx                    # Route definitions
│   ├── index.css                  # Tailwind entrypoint
│   ├── main.tsx                   # React root
│   └── vite-env.d.ts
├── index.html
├── package.json
├── postcss.config.js
├── tailwind.config.js
├── tsconfig.json
├── tsconfig.node.json
└── vite.config.ts
```

## Why this shape?

- **`components/` is split by domain** (`editor`, `mockups`, `dashboard`) rather than one flat folder, so the editor — the most complex part of the app — doesn't get lost among unrelated UI.
- **`hooks/` owns all Appwrite data access** for a given resource (projects, favorites, dashboard stats). Pages call hooks; hooks call `lib/appwrite.ts`. No page talks to the Appwrite SDK directly, which keeps permission logic and query keys in one place per resource.
- **`data/mockupCatalog.ts` is the single source of truth** for what mockups exist. Adding a new mockup template means adding one object here (plus an SVG in `public/mockups/`) — no other file needs to change.
- **`lib/appwrite.ts` is the only file that imports the Appwrite SDK directly**, wrapping it in typed `authService` / `storageService` objects so the rest of the app depends on a stable interface, not the SDK's raw API.
