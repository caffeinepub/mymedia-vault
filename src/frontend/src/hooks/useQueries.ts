import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import type {
  ExternalBlob,
  MediaItem,
  MediaType,
  UserProfile,
} from "../backend";
import { useActor } from "./useActor";

export function useGetCallerUserProfile() {
  const { actor, isFetching: actorFetching } = useActor();

  const query = useQuery<UserProfile | null>({
    queryKey: ["currentUserProfile"],
    queryFn: async () => {
      if (!actor) throw new Error("Actor not available");
      return actor.getCallerUserProfile();
    },
    enabled: !!actor && !actorFetching,
    retry: false,
  });

  return {
    ...query,
    isLoading: actorFetching || query.isLoading,
    isFetched: !!actor && query.isFetched,
  };
}

export function useSaveCallerUserProfile() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (profile: UserProfile) => {
      if (!actor) throw new Error("Actor not available");
      return actor.saveCallerUserProfile(profile);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["currentUserProfile"] });
    },
  });
}

export function useGetUserMediaItems() {
  const { actor, isFetching: actorFetching } = useActor();
  return useQuery<MediaItem[]>({
    queryKey: ["userMediaItems"],
    queryFn: async () => {
      if (!actor) return [];
      return actor.getUserMediaItems();
    },
    enabled: !!actor && !actorFetching,
  });
}

export function useAddMediaItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({
      blob,
      filename,
      mediaType,
      mimeType,
      fileSize,
    }: {
      blob: ExternalBlob;
      filename: string;
      mediaType: MediaType;
      mimeType: string;
      fileSize: bigint;
    }) => {
      if (!actor) throw new Error("Actor not available");
      return actor.addMediaItem(blob, filename, mediaType, mimeType, fileSize);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userMediaItems"] });
    },
  });
}

export function useDeleteMediaItem() {
  const { actor } = useActor();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: string) => {
      if (!actor) throw new Error("Actor not available");
      return actor.deleteMediaItem(id);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["userMediaItems"] });
    },
  });
}
