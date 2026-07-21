import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { APPWRITE, ID, Permission, Role, Query, databases } from '@/lib/appwrite';
import { useAuth } from './useAuth';
import type { FavoriteDocument } from '@/types';
import { logActivity } from './useActivityLog';

const DB = APPWRITE.databaseId;
const COLLECTION = APPWRITE.collections.favorites;

export function useFavorites() {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const ownerId = user?.$id ?? '';

  const favoritesQuery = useQuery({
    queryKey: ['favorites', ownerId],
    enabled: !!ownerId,
    queryFn: async () => {
      const res = await databases.listDocuments(DB, COLLECTION, [
        Query.equal('ownerId', ownerId),
        Query.limit(200),
      ]);
      return res.documents as unknown as FavoriteDocument[];
    },
  });

  const favoriteIds = new Set((favoritesQuery.data ?? []).map((f) => f.mockupId));

  const addFavorite = useMutation({
    mutationFn: async (mockupId: string) => {
      const doc = await databases.createDocument(
        DB,
        COLLECTION,
        ID.unique(),
        { ownerId, mockupId },
        [
          Permission.read(Role.user(ownerId)),
          Permission.delete(Role.user(ownerId)),
        ],
      );
      await logActivity(ownerId, 'mockup_favorited', { mockupId });
      return doc;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites', ownerId] }),
  });

  const removeFavorite = useMutation({
    mutationFn: async (favorite: FavoriteDocument) => {
      await databases.deleteDocument(DB, COLLECTION, favorite.$id);
      await logActivity(ownerId, 'mockup_unfavorited', { mockupId: favorite.mockupId });
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ['favorites', ownerId] }),
  });

  const toggleFavorite = (mockupId: string) => {
    const existing = (favoritesQuery.data ?? []).find((f) => f.mockupId === mockupId);
    if (existing) {
      removeFavorite.mutate(existing);
    } else {
      addFavorite.mutate(mockupId);
    }
  };

  return {
    favorites: favoritesQuery.data ?? [],
    favoriteIds,
    isLoading: favoritesQuery.isLoading,
    toggleFavorite,
    addFavorite,
    removeFavorite,
  };
}
