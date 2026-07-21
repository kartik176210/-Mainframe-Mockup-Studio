import {
  Account,
  Client,
  Databases,
  ID,
  Query,
  Storage,
  Permission,
  Role,
  OAuthProvider,
  type Models,
  type RealtimeResponseEvent,
} from 'appwrite';

// ---------------------------------------------------------------------------
// Environment
// ---------------------------------------------------------------------------
function resolveAppUrl() {
  const configured = import.meta.env.VITE_APP_URL as string | undefined;
  if (configured) return configured;

  if (typeof window === 'undefined') return 'http://localhost:5173';

  const { protocol, hostname, port } = window.location;
  const normalizedHost = hostname === '127.0.0.1' || hostname === '0.0.0.0' || hostname === '[::1]' ? 'localhost' : hostname;
  return `${protocol}//${normalizedHost}${port ? `:${port}` : ''}`;
}

const env = {
  endpoint: import.meta.env.VITE_APPWRITE_ENDPOINT as string,
  projectId: import.meta.env.VITE_APPWRITE_PROJECT_ID as string,
  databaseId: import.meta.env.VITE_APPWRITE_DATABASE_ID as string,
  appUrl: resolveAppUrl(),
  collections: {
    projects: import.meta.env.VITE_APPWRITE_COLLECTION_PROJECTS as string,
    mockups: import.meta.env.VITE_APPWRITE_COLLECTION_MOCKUPS as string,
    images: import.meta.env.VITE_APPWRITE_COLLECTION_IMAGES as string,
    downloads: import.meta.env.VITE_APPWRITE_COLLECTION_DOWNLOADS as string,
    favorites: import.meta.env.VITE_APPWRITE_COLLECTION_FAVORITES as string,
    activityLogs: import.meta.env.VITE_APPWRITE_COLLECTION_ACTIVITY_LOGS as string,
  },
  buckets: {
    artwork: import.meta.env.VITE_APPWRITE_BUCKET_ARTWORK as string,
    thumbnails: import.meta.env.VITE_APPWRITE_BUCKET_THUMBNAILS as string,
    exports: import.meta.env.VITE_APPWRITE_BUCKET_EXPORTS as string,
  },
};

if (!env.endpoint || !env.projectId) {
  // eslint-disable-next-line no-console
  console.warn(
    '[Mainframe Mockup Studio] Missing Appwrite environment variables. Copy .env.example to .env and fill in your project details.',
  );
}

// ---------------------------------------------------------------------------
// Client + core services
// ---------------------------------------------------------------------------
export const client = new Client().setEndpoint(env.endpoint).setProject(env.projectId);

export const account = new Account(client);
export const databases = new Databases(client);
export const storage = new Storage(client);

export { ID, Query, Permission, Role };
export const APPWRITE = env;

// ---------------------------------------------------------------------------
// Auth service
// ---------------------------------------------------------------------------
export const authService = {
  async getCurrentUser(): Promise<Models.User<Models.Preferences> | null> {
    try {
      return await account.get();
    } catch {
      return null;
    }
  },

  async createAccount(email: string, password: string, name: string) {
    await account.create(ID.unique(), email, password, name);

    try {
      await account.createEmailPasswordSession(email, password);
    } catch (error) {
      console.warn('[Auth] Session creation after signup failed, continuing with local flow', error);
    }

    try {
      await this.sendVerificationEmail();
    } catch (error) {
      console.warn('[Auth] Verification email send failed, continuing', error);
    }

    try {
      return await account.get();
    } catch (error) {
      console.warn('[Auth] Fetching current user after signup failed', error);
      return null;
    }
  },

  async login(email: string, password: string) {
    await account.createEmailPasswordSession(email, password);
    return account.get();
  },

  async loginWithGoogle() {
    account.createOAuth2Session(
      OAuthProvider.Google,
      `${env.appUrl}/dashboard`,
      `${env.appUrl}/login?error=oauth_failed`,
    );
  },

  async logout() {
    await account.deleteSession('current');
  },

  async sendVerificationEmail() {
    await account.createVerification(`${env.appUrl}/verify-email`);
  },

  async confirmVerification(userId: string, secret: string) {
    await account.updateVerification(userId, secret);
  },

  async sendPasswordRecovery(email: string) {
    await account.createRecovery(email, `${env.appUrl}/reset-password`);
  },

  async confirmPasswordRecovery(userId: string, secret: string, password: string) {
    await account.updateRecovery(userId, secret, password);
  },

  async updateName(name: string) {
    return account.updateName(name);
  },

  async updatePassword(newPassword: string, oldPassword: string) {
    return account.updatePassword(newPassword, oldPassword);
  },

  async updatePrefs(prefs: Record<string, unknown>) {
    return account.updatePrefs(prefs);
  },

  async deleteCurrentAccount() {
    // Appwrite client SDK cannot hard-delete a user; we deactivate + sign out.
    // A server-side Appwrite Function (see functions/delete-account) performs the
    // actual `users.delete()` call using a privileged API key.
    await account.updatePrefs({ deletionRequested: true, deletionRequestedAt: new Date().toISOString() });
    await account.deleteSessions();
  },
};

// ---------------------------------------------------------------------------
// Storage helpers
// ---------------------------------------------------------------------------
export const storageService = {
  async uploadFile(bucketId: string, file: File, permissions?: string[]) {
    return storage.createFile(bucketId, ID.unique(), file, permissions);
  },

  getFilePreview(bucketId: string, fileId: string, width = 800, height = 800) {
    return storage.getFilePreview(bucketId, fileId, width, height).toString();
  },

  getFileView(bucketId: string, fileId: string) {
    const url = storage.getFileView(bucketId, fileId).toString();
    const [base, query] = url.split('?');
    const params = new URLSearchParams(query ?? '');
    params.set('project', env.projectId);
    return `${base}?${params.toString()}`;
  },

  getFileDownload(bucketId: string, fileId: string) {
    return storage.getFileDownload(bucketId, fileId).toString();
  },

  async deleteFile(bucketId: string, fileId: string) {
    return storage.deleteFile(bucketId, fileId);
  },
};

// ---------------------------------------------------------------------------
// Realtime helper
// ---------------------------------------------------------------------------
export function subscribeToCollection(
  collectionId: string,
  callback: (payload: RealtimeResponseEvent<unknown>) => void,
) {
  const channel = `databases.${env.databaseId}.collections.${collectionId}.documents`;
  return client.subscribe(channel, callback);
}
