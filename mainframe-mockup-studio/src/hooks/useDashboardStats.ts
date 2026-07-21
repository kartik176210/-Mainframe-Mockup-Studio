import { useQuery } from '@tanstack/react-query';
import { APPWRITE, Query, databases } from '@/lib/appwrite';
import { useAuth } from './useAuth';
import type { ImageDocument, ProjectDocument } from '@/types';

const DB = APPWRITE.databaseId;

export function useDashboardStats() {
  const { user } = useAuth();
  const ownerId = user?.$id ?? '';

  return useQuery({
    queryKey: ['dashboard-stats', ownerId],
    enabled: !!ownerId,
    queryFn: async () => {
      const [projects, downloads, images] = await Promise.all([
        databases.listDocuments(DB, APPWRITE.collections.projects, [
          Query.equal('ownerId', ownerId),
          Query.orderDesc('lastEditedAt'),
          Query.limit(100),
        ]),
        databases.listDocuments(DB, APPWRITE.collections.downloads, [
          Query.equal('ownerId', ownerId),
          Query.limit(500),
        ]),
        databases.listDocuments(DB, APPWRITE.collections.images, [
          Query.equal('ownerId', ownerId),
          Query.limit(500),
        ]),
      ]);

      const projectDocs = projects.documents as unknown as ProjectDocument[];
      const imageDocs = images.documents as unknown as ImageDocument[];
      const storageUsedBytes = imageDocs.reduce((sum, img) => sum + (img.sizeBytes || 0), 0);

      return {
        totalProjects: projects.total,
        totalDownloads: downloads.total,
        storageUsedBytes,
        recentProjects: projectDocs.slice(0, 6),
      };
    },
  });
}
