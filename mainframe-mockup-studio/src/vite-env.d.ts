/// <reference types="vite/client" />

interface ImportMetaEnv {
  readonly VITE_APPWRITE_ENDPOINT: string;
  readonly VITE_APPWRITE_PROJECT_ID: string;
  readonly VITE_APPWRITE_DATABASE_ID: string;
  readonly VITE_APPWRITE_COLLECTION_PROJECTS: string;
  readonly VITE_APPWRITE_COLLECTION_MOCKUPS: string;
  readonly VITE_APPWRITE_COLLECTION_IMAGES: string;
  readonly VITE_APPWRITE_COLLECTION_DOWNLOADS: string;
  readonly VITE_APPWRITE_COLLECTION_FAVORITES: string;
  readonly VITE_APPWRITE_COLLECTION_ACTIVITY_LOGS: string;
  readonly VITE_APPWRITE_BUCKET_ARTWORK: string;
  readonly VITE_APPWRITE_BUCKET_THUMBNAILS: string;
  readonly VITE_APPWRITE_BUCKET_EXPORTS: string;
  readonly VITE_APP_URL: string;
}

interface ImportMeta {
  readonly env: ImportMetaEnv;
}
