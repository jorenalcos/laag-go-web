import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { tourApi } from "../api/tour.api";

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
