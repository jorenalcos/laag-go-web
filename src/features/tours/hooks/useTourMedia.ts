import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { tourMediaApi } from "../api/tourMedia.api";

export const tourMediaKeys = {
  all: ["tour-media"] as const,
  tour: (tourId: string) => [...tourMediaKeys.all, tourId] as const,
};

export function useTourMedia(tourId: string, enabled = true) {
  return useQuery({
    queryKey: tourMediaKeys.tour(tourId),
    queryFn: () => tourMediaApi.getForTour(tourId),
    enabled: Boolean(tourId) && enabled,
  });
}

export function useAssociateTourMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tourId, mediaId }: { tourId: string; mediaId: string }) => tourMediaApi.associate(tourId, mediaId),
    onSuccess: (_media, variables) => queryClient.invalidateQueries({ queryKey: tourMediaKeys.tour(variables.tourId) }),
  });
}

export function useReorderTourMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tourId, mediaIds }: { tourId: string; mediaIds: string[] }) => tourMediaApi.reorder(tourId, mediaIds),
    onSuccess: (media, variables) => queryClient.setQueryData(tourMediaKeys.tour(variables.tourId), media),
  });
}

export function useRemoveTourMedia() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ tourId, mediaId }: { tourId: string; mediaId: string }) => tourMediaApi.remove(tourId, mediaId),
    onSuccess: (media, variables) => queryClient.setQueryData(tourMediaKeys.tour(variables.tourId), media),
  });
}
