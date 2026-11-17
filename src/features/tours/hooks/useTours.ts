import { useQuery } from "@tanstack/react-query";

import { tourApi } from "../api/tour.api";
import type { PublicToursParams } from "../types/tour.types";

export const tourKeys = {
  all: ["tours"] as const,
  lists: () => [...tourKeys.all, "list"] as const,
  list: (params: PublicToursParams) =>
    [...tourKeys.lists(), params] as const,
  details: () => [...tourKeys.all, "detail"] as const,
  detail: (slug: string) =>
    [...tourKeys.details(), slug] as const,
};

export function usePublicTours(params: PublicToursParams = {}) {
  return useQuery({
    queryKey: tourKeys.list(params),
    queryFn: () => tourApi.getPublicTours(params),
  });
}

export function usePublicTour(slug: string) {
  return useQuery({
    queryKey: tourKeys.detail(slug),
    queryFn: () => tourApi.getPublicTourBySlug(slug),
    enabled: Boolean(slug),
  });
}
