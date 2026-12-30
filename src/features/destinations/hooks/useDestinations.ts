import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { destinationApi } from "../api/destination.api";
import type { DestinationInput, DestinationStatus } from "../types/destination.types";

export const destinationKeys = {
  all: ["destinations"] as const,
  admin: () => [...destinationKeys.all, "admin"] as const,
  public: () => [...destinationKeys.all, "public"] as const,
};

export function useAdminDestinations(enabled = true) {
  return useQuery({ queryKey: destinationKeys.admin(), queryFn: destinationApi.getAdminDestinations, enabled });
}

export function usePublicDestinations() {
  return useQuery({ queryKey: destinationKeys.public(), queryFn: destinationApi.getPublicDestinations });
}

function useRefreshDestinations() {
  const client = useQueryClient();
  return async () => {
    await Promise.all([
      client.invalidateQueries({ queryKey: destinationKeys.all }),
      client.invalidateQueries({ queryKey: ["tours"] }),
    ]);
  };
}

export function useCreateDestination() {
  const refresh = useRefreshDestinations();
  return useMutation({ mutationFn: (input: DestinationInput) => destinationApi.create(input), onSuccess: refresh });
}

export function useUpdateDestination() {
  const refresh = useRefreshDestinations();
  return useMutation({ mutationFn: ({ id, input }: { id: string; input: Partial<DestinationInput> }) => destinationApi.update(id, input), onSuccess: refresh });
}

export function useSetDestinationStatus() {
  const refresh = useRefreshDestinations();
  return useMutation({ mutationFn: ({ id, status }: { id: string; status: DestinationStatus }) => destinationApi.setStatus(id, status), onSuccess: refresh });
}
