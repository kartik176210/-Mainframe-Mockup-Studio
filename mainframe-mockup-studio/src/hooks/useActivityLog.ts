import { APPWRITE, ID, Permission, Role, databases, Query } from '@/lib/appwrite';
import type { ActivityLogDocument } from '@/types';

const DB = APPWRITE.databaseId;
const COLLECTION = APPWRITE.collections.activityLogs;

export async function logActivity(
  ownerId: string,
  action: ActivityLogDocument['action'],
  meta: Record<string, unknown> = {},
) {
  if (!ownerId) return;
  try {
    await databases.createDocument(
      DB,
      COLLECTION,
      ID.unique(),
      {
        ownerId,
        action,
        meta: JSON.stringify(meta),
      },
      [Permission.read(Role.user(ownerId))],
    );
  } catch {
    // Activity logging is best-effort and should never block the primary action.
  }
}

export async function getRecentActivity(ownerId: string, limit = 10) {
  const res = await databases.listDocuments(DB, COLLECTION, [
    Query.equal('ownerId', ownerId),
    Query.orderDesc('$createdAt'),
    Query.limit(limit),
  ]);
  return res.documents as unknown as ActivityLogDocument[];
}
