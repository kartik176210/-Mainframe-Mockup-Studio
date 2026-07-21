import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { APPWRITE, ID, Permission, Role, databases, storageService } from '@/lib/appwrite';
import { useAuth } from './useAuth';
import type { ProjectDocument } from '@/types';
import { logActivity } from './useActivityLog';

const DB = APPWRITE.databaseId;
const COLLECTION = APPWRITE.collections.projects;

export function useProjects() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const ownerId = user?.$id ?? '';

  const projectsQuery = useQuery({
    queryKey: ['projects', ownerId],
    enabled: !!ownerId,
    queryFn: async () => {
      const { Query } = await import('appwrite');
      const res = await databases.listDocuments(DB, COLLECTION, [
        Query.equal('ownerId', ownerId),
        Query.orderDesc('lastEditedAt'),
        Query.limit(100),
      ]);
      return res.documents as unknown as ProjectDocument[];
    },
  });

  const createProject = useMutation({
    mutationFn: async (input: { name: string; mockupId: string; mockupCategory: string }) => {
      const now = new Date().toISOString();
      const doc = await databases.createDocument(
        DB,
        COLLECTION,
        ID.unique(),
        {
          ownerId,
          name: input.name,
          mockupId: input.mockupId,
          mockupCategory: input.mockupCategory,
          thumbnailFileId: null,
          thumbnailUrl: null,
          layersJson: '[]',
          lastEditedAt: now,
        },
        [
          Permission.read(Role.user(ownerId)),
          Permission.update(Role.user(ownerId)),
          Permission.delete(Role.user(ownerId)),
        ],
      );
      await logActivity(ownerId, 'project_created', { projectId: doc.$id, name: input.name });
      return doc as unknown as ProjectDocument;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', ownerId] }),
  });

  const renameProject = useMutation({
    mutationFn: async ({ id, name }: { id: string; name: string }) => {
      const doc = await databases.updateDocument(DB, COLLECTION, id, { name });
      await logActivity(ownerId, 'project_renamed', { projectId: id, name });
      return doc;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', ownerId] }),
  });

  const duplicateProject = useMutation({
    mutationFn: async (project: ProjectDocument) => {
      const now = new Date().toISOString();
      const doc = await databases.createDocument(
        DB,
        COLLECTION,
        ID.unique(),
        {
          ownerId,
          name: `${project.name} (Copy)`,
          mockupId: project.mockupId,
          mockupCategory: project.mockupCategory,
          thumbnailFileId: project.thumbnailFileId,
          thumbnailUrl: project.thumbnailUrl,
          layersJson: project.layersJson,
          lastEditedAt: now,
        },
        [
          Permission.read(Role.user(ownerId)),
          Permission.update(Role.user(ownerId)),
          Permission.delete(Role.user(ownerId)),
        ],
      );
      await logActivity(ownerId, 'project_duplicated', { projectId: doc.$id });
      return doc;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', ownerId] }),
  });

  const deleteProject = useMutation({
    mutationFn: async (project: ProjectDocument) => {
      if (project.thumbnailFileId) {
        await storageService
          .deleteFile(APPWRITE.buckets.thumbnails, project.thumbnailFileId)
          .catch(() => undefined);
      }
      await databases.deleteDocument(DB, COLLECTION, project.$id);
      await logActivity(ownerId, 'project_deleted', { projectId: project.$id });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', ownerId] }),
  });

  const saveProject = useMutation({
    mutationFn: async ({
      id,
      layersJson,
      thumbnailFileId,
      thumbnailUrl,
    }: {
      id: string;
      layersJson: string;
      thumbnailFileId?: string | null;
      thumbnailUrl?: string | null;
    }) => {
      const doc = await databases.updateDocument(DB, COLLECTION, id, {
        layersJson,
        ...(thumbnailFileId !== undefined ? { thumbnailFileId } : {}),
        ...(thumbnailUrl !== undefined ? { thumbnailUrl } : {}),
        lastEditedAt: new Date().toISOString(),
      });
      await logActivity(ownerId, 'project_saved', { projectId: id });
      return doc;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['projects', ownerId] }),
  });

  return {
    projects: projectsQuery.data ?? [],
    isLoading: projectsQuery.isLoading,
    error: projectsQuery.error,
    createProject,
    renameProject,
    duplicateProject,
    deleteProject,
    saveProject,
  };
}

export function useProject(projectId: string | undefined) {
  return useQuery({
    queryKey: ['project', projectId],
    enabled: !!projectId,
    queryFn: async () => {
      const doc = await databases.getDocument(DB, COLLECTION, projectId as string);
      return doc as unknown as ProjectDocument;
    },
  });
}
