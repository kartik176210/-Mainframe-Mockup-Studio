/**
 * scripts/setup-appwrite.mjs
 *
 * Provisions the Appwrite Cloud backend for Mainframe Mockup Studio:
 * - Database + all collections/attributes/indexes
 * - Storage buckets with sane size/mime limits
 *
 * Usage:
 *   1. Copy .env.example to .env and fill in VITE_APPWRITE_ENDPOINT,
 *      VITE_APPWRITE_PROJECT_ID, and APPWRITE_API_KEY (a server API key with
 *      the `databases.write` and `buckets.write` scopes, created in
 *      Appwrite Console -> Overview -> Integrations -> API Keys).
 *   2. Run: npm run setup:appwrite
 *
 * This script is idempotent — re-running it skips resources that already exist.
 */
import 'dotenv/config';
import {
  Client,
  Databases,
  Storage,
  Permission,
  Role,
  ID,
  IndexType,
  Query,
} from 'node-appwrite';

const required = ['VITE_APPWRITE_ENDPOINT', 'VITE_APPWRITE_PROJECT_ID', 'APPWRITE_API_KEY'];
for (const key of required) {
  if (!process.env[key]) {
    console.error(`Missing required env var: ${key}. Copy .env.example to .env and fill it in.`);
    process.exit(1);
  }
}

const client = new Client()
  .setEndpoint(process.env.VITE_APPWRITE_ENDPOINT)
  .setProject(process.env.VITE_APPWRITE_PROJECT_ID)
  .setKey(process.env.APPWRITE_API_KEY);

const databases = new Databases(client);
const storage = new Storage(client);

const DB_ID = process.env.VITE_APPWRITE_DATABASE_ID || 'mockup_studio_db';

async function ignoreExists(promise, label) {
  try {
    await promise;
    console.log(`  ✓ ${label}`);
  } catch (err) {
    if (err.code === 409) {
      console.log(`  • ${label} (already exists, skipped)`);
    } else {
      console.error(`  ✗ ${label}:`, err.message);
      throw err;
    }
  }
}

async function ensureDatabase() {
  console.log(`\nDatabase: ${DB_ID}`);

  try {
    const existing = await databases.list([Query.equal('$id', [DB_ID])]);
    if (existing.databases?.some((db) => db.$id === DB_ID)) {
      console.log('  • database already exists, skipped');
      return;
    }
  } catch (err) {
    if (err.code !== 404) {
      console.warn(`  • could not verify database existence: ${err.message}`);
    }
  }

  await ignoreExists(databases.create(DB_ID, 'Mainframe Mockup Studio'), 'create database');
}

async function ensureCollection(id, name, attributes, indexes, permissions) {
  console.log(`\nCollection: ${name} (${id})`);
  await ignoreExists(
    databases.createCollection(DB_ID, id, name, permissions, false, true),
    'create collection',
  );

  for (const attr of attributes) {
    const label = `attribute ${attr.key} (${attr.type})`;
    const defaultValue = attr.required ? undefined : attr.default;

    switch (attr.type) {
      case 'string':
        await ignoreExists(
          databases.createStringAttribute(
            DB_ID,
            id,
            attr.key,
            attr.size,
            attr.required,
            defaultValue,
            attr.array,
          ),
          label,
        );
        break;
      case 'boolean':
        await ignoreExists(
          databases.createBooleanAttribute(DB_ID, id, attr.key, attr.required, defaultValue),
          label,
        );
        break;
      case 'integer':
        await ignoreExists(
          databases.createIntegerAttribute(
            DB_ID,
            id,
            attr.key,
            attr.required,
            attr.min,
            attr.max,
            defaultValue,
          ),
          label,
        );
        break;
      case 'datetime':
        await ignoreExists(
          databases.createDatetimeAttribute(DB_ID, id, attr.key, attr.required, defaultValue),
          label,
        );
        break;
      default:
        throw new Error(`Unsupported attribute type: ${attr.type}`);
    }
  }

  // Appwrite needs attributes to finish provisioning before indexes can be created.
  await new Promise((r) => setTimeout(r, 2000));

  for (const idx of indexes) {
    await ignoreExists(
      databases.createIndex(DB_ID, id, idx.key, idx.type, idx.attributes, idx.orders),
      `index ${idx.key}`,
    );
  }
}

async function ensureBucket(id, name, allowedExtensions, maxSizeBytes) {
  console.log(`\nBucket: ${name} (${id})`);

  try {
    const existingBuckets = await storage.listBuckets();
    if (existingBuckets.buckets?.some((bucket) => bucket.$id === id)) {
      console.log('  • bucket already exists, skipped');
      return;
    }
  } catch (err) {
    console.warn(`  • could not verify bucket existence: ${err.message}`);
  }

  try {
    await ignoreExists(
      storage.createBucket(
        id,
        name,
        [Permission.read(Role.any()), Permission.create(Role.users())],
        false, // fileSecurity: false — uses bucket-level + per-file permissions set at upload time
        true, // enabled
        maxSizeBytes,
        allowedExtensions,
        undefined,
        true, // encryption
        false, // antivirus (enable in Console if your Appwrite instance supports it)
      ),
      'create bucket',
    );
  } catch (err) {
    if (err.code === 403 && /additional_resource_not_allowed|maximum number of buckets/i.test(err.message || '')) {
      console.warn(`  • create bucket skipped due to plan limit: ${err.message}`);
      return;
    }
    throw err;
  }
}

const userOwnedPermissions = [Permission.read(Role.any()), Permission.create(Role.users())];

async function main() {
  await ensureDatabase();

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_PROJECTS || 'projects',
    'Projects',
    [
      { key: 'ownerId', type: 'string', size: 64, required: true },
      { key: 'name', type: 'string', size: 256, required: true },
      { key: 'mockupId', type: 'string', size: 64, required: true },
      { key: 'mockupCategory', type: 'string', size: 64, required: true },
      { key: 'thumbnailFileId', type: 'string', size: 64, required: false },
      { key: 'thumbnailUrl', type: 'string', size: 512, required: false },
      { key: 'layersJson', type: 'string', size: 100000, required: true, default: '[]' },
      { key: 'lastEditedAt', type: 'datetime', required: true },
    ],
    [
      { key: 'idx_owner', type: IndexType.Key, attributes: ['ownerId'] },
      { key: 'idx_owner_lastEdited', type: IndexType.Key, attributes: ['ownerId', 'lastEditedAt'], orders: ['ASC', 'DESC'] },
    ],
    userOwnedPermissions,
  );

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_MOCKUPS || 'mockups',
    'Mockups',
    [
      { key: 'name', type: 'string', size: 256, required: true },
      { key: 'category', type: 'string', size: 64, required: true },
      { key: 'previewFileId', type: 'string', size: 64, required: false },
      { key: 'tags', type: 'string', size: 128, required: false, array: true },
      { key: 'isPremium', type: 'boolean', required: false, default: false },
    ],
    [{ key: 'idx_category', type: IndexType.Key, attributes: ['category'] }],
    [Permission.read(Role.any())],
  );

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_IMAGES || 'images',
    'Images',
    [
      { key: 'ownerId', type: 'string', size: 64, required: true },
      { key: 'fileId', type: 'string', size: 64, required: true },
      { key: 'fileName', type: 'string', size: 256, required: true },
      { key: 'mimeType', type: 'string', size: 64, required: true },
      { key: 'width', type: 'integer', required: false, default: 0 },
      { key: 'height', type: 'integer', required: false, default: 0 },
      { key: 'sizeBytes', type: 'integer', required: true },
    ],
    [{ key: 'idx_owner', type: IndexType.Key, attributes: ['ownerId'] }],
    userOwnedPermissions,
  );

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_DOWNLOADS || 'downloads',
    'Downloads',
    [
      { key: 'ownerId', type: 'string', size: 64, required: true },
      { key: 'projectId', type: 'string', size: 64, required: true },
      { key: 'format', type: 'string', size: 16, required: true },
      { key: 'resolution', type: 'string', size: 16, required: true },
      { key: 'transparent', type: 'boolean', required: false, default: false },
    ],
    [{ key: 'idx_owner', type: IndexType.Key, attributes: ['ownerId'] }],
    userOwnedPermissions,
  );

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_FAVORITES || 'favorites',
    'Favorites',
    [
      { key: 'ownerId', type: 'string', size: 64, required: true },
      { key: 'mockupId', type: 'string', size: 64, required: true },
    ],
    [
      { key: 'idx_owner', type: IndexType.Key, attributes: ['ownerId'] },
      { key: 'idx_owner_mockup', type: IndexType.Unique, attributes: ['ownerId', 'mockupId'] },
    ],
    userOwnedPermissions,
  );

  await ensureCollection(
    process.env.VITE_APPWRITE_COLLECTION_ACTIVITY_LOGS || 'activity_logs',
    'Activity Logs',
    [
      { key: 'ownerId', type: 'string', size: 64, required: true },
      { key: 'action', type: 'string', size: 64, required: true },
      { key: 'meta', type: 'string', size: 2000, required: false, default: '{}' },
    ],
    [{ key: 'idx_owner', type: IndexType.Key, attributes: ['ownerId'] }],
    userOwnedPermissions,
  );

  await ensureBucket(
    process.env.VITE_APPWRITE_BUCKET_ARTWORK || 'artwork_uploads',
    'Artwork Uploads',
    ['png', 'jpg', 'jpeg', 'svg'],
    15 * 1024 * 1024,
  );
  await ensureBucket(
    process.env.VITE_APPWRITE_BUCKET_THUMBNAILS || 'project_thumbnails',
    'Project Thumbnails',
    ['png', 'jpg', 'jpeg'],
    5 * 1024 * 1024,
  );
  await ensureBucket(
    process.env.VITE_APPWRITE_BUCKET_EXPORTS || 'exports',
    'Mockup Exports',
    ['png', 'jpg', 'jpeg'],
    25 * 1024 * 1024,
  );

  console.log('\n✅ Appwrite backend provisioned successfully.');
  console.log('Next: enable Email/Password and Google OAuth under Auth in the Appwrite Console.');
}

main().catch((err) => {
  console.error('\nProvisioning failed:', err);
  process.exit(1);
});
