import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { tourApi } from "../api/tour.api";
import type { CreateTourInput, ManagedTourParams, TourStatus, UpdateTourInput } from "../types/tour.types";

export const managedTourKeys = {
  all: ["tours", "managed"] as const,
  page: (page: number) => [...managedTourKeys.all, page] as const,
};

export function useManagedTours(enabled = true) {
  return useQuery({
    queryKey: managedTourKeys.all,
    queryFn: () => tourApi.getAllManagedTours(),
    enabled,
  });
}

export const managedTourListKeys = {
  all: ["tours", "managed-list"] as const,
  list: (params: ManagedTourParams) => [...managedTourListKeys.all, params] as const,
};

export function useManagedTourList(params: ManagedTourParams = {}, enabled = true) {
  return useQuery({
    queryKey: managedTourListKeys.list(params),
    queryFn: () => tourApi.getManagedTours(params),
    enabled,
  });
}

function useRefreshTours() {
  const queryClient = useQueryClient();
  return async () => {
    await queryClient.invalidateQueries({ queryKey: ["tours"] });
  };
}

export function useCreateManagedTour() {
  const refresh = useRefreshTours();
  return useMutation({ mutationFn: (payload: CreateTourInput) => tourApi.createManagedTour(payload), onSuccess: refresh });
}

export function useUpdateManagedTour() {
  const refresh = useRefreshTours();
  return useMutation({ mutationFn: ({ id, payload }: { id: string; payload: UpdateTourInput }) => tourApi.updateManagedTour(id, payload), onSuccess: refresh });
}

export function useUpdateManagedTourStatus() {
  const refresh = useRefreshTours();
  return useMutation({ mutationFn: ({ id, status }: { id: string; status: TourStatus }) => tourApi.updateManagedTourStatus(id, status), onSuccess: refresh });
}

export function useArchiveManagedTour() {
  const refresh = useRefreshTours();
  return useMutation({ mutationFn: (id: string) => tourApi.archiveManagedTour(id), onSuccess: refresh });
}

export function useSetTourDestinations() {
  const refresh = useRefreshTours();
  return useMutation({
    mutationFn: ({ tourId, destinationIds }: { tourId: string; destinationIds: string[] }) => tourApi.setTourDestinations(tourId, destinationIds),
    onSuccess: refresh,
  });
}

export function useSetTourItinerary() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({
      tourId,
      itineraryId,
    }: {
      tourId: string;
      itineraryId: string | null;
    }) => tourApi.setTourItinerary(tourId, itineraryId),
    onSuccess: async () => {
      await queryClient.invalidateQueries({ queryKey: managedTourKeys.all });
    },
  });
}
