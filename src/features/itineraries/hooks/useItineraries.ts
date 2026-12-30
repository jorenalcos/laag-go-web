import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { itineraryApi } from "../api/itinerary.api";
import type {
  CreateItineraryInput,
  ItineraryListParams,
  ItineraryStatus,
  UpdateItineraryInput,
  UpdateItineraryStopInput,
  ItineraryStopInput,
  PublicItineraryParams,
} from "../types/itinerary.types";

export const itineraryKeys = {
  all: ["itineraries"] as const,
  lists: () => [...itineraryKeys.all, "list"] as const,
  list: (params: ItineraryListParams) => [...itineraryKeys.lists(), params] as const,
  details: () => [...itineraryKeys.all, "detail"] as const,
  detail: (id: string) => [...itineraryKeys.details(), id] as const,
  publicLists: () => [...itineraryKeys.all, "public", "list"] as const,
  publicList: (params: PublicItineraryParams) =>
    [...itineraryKeys.publicLists(), params] as const,
  publicDetails: () => [...itineraryKeys.all, "public", "detail"] as const,
  publicDetail: (id: string) =>
    [...itineraryKeys.publicDetails(), id] as const,
};

export function usePublicItineraries(params: PublicItineraryParams = {}) {
  return useQuery({
    queryKey: itineraryKeys.publicList(params),
    queryFn: () => itineraryApi.listPublic(params),
  });
}

export function usePublicItinerary(id: string) {
  return useQuery({
    queryKey: itineraryKeys.publicDetail(id),
    queryFn: () => itineraryApi.getPublicById(id),
    enabled: Boolean(id),
  });
}

export function useItineraries(params: ItineraryListParams = {}, enabled = true) {
  return useQuery({
    queryKey: itineraryKeys.list(params),
    queryFn: () => itineraryApi.list(params),
    enabled,
  });
}

export function useAllItineraryTemplates(enabled = true) {
  return useQuery({
    queryKey: [...itineraryKeys.all, "all-templates"],
    queryFn: () => itineraryApi.getAll(),
    enabled,
  });
}

function useItineraryMutation<TInput>(mutationFn: (input: TInput) => Promise<unknown>) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: async (data) => {
      await queryClient.invalidateQueries({ queryKey: itineraryKeys.all });
      await queryClient.invalidateQueries({ queryKey: ["tours"] });
      if (
        data &&
        typeof data === "object" &&
        "id" in data &&
        typeof data.id === "string"
      ) {
        queryClient.setQueryData(itineraryKeys.detail(data.id), data);
      }
    },
  });
}

export function useCreateItinerary() {
  return useItineraryMutation((input: CreateItineraryInput) => itineraryApi.create(input));
}

export function useUpdateItinerary() {
  return useItineraryMutation(({ id, input }: { id: string; input: UpdateItineraryInput }) =>
    itineraryApi.update(id, input),
  );
}

export function useUpdateItineraryStatus() {
  return useItineraryMutation(({ id, status }: { id: string; status: ItineraryStatus }) =>
    itineraryApi.updateStatus(id, status),
  );
}

export function useArchiveItinerary() {
  return useItineraryMutation((id: string) => itineraryApi.archive(id));
}

export function useAddItineraryStop() {
  return useItineraryMutation(({ id, input }: { id: string; input: ItineraryStopInput }) =>
    itineraryApi.addStop(id, input),
  );
}

export function useUpdateItineraryStop() {
  return useItineraryMutation(({
    id,
    stopId,
    input,
  }: {
    id: string;
    stopId: string;
    input: UpdateItineraryStopInput;
  }) => itineraryApi.updateStop(id, stopId, input));
}

export function useDeleteItineraryStop() {
  return useItineraryMutation(({ id, stopId }: { id: string; stopId: string }) =>
    itineraryApi.deleteStop(id, stopId),
  );
}
