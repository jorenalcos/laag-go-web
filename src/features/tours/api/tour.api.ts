import api from "../../../lib/axios";

import type {
  PublicTourResponse,
  PublicToursParams,
  PublicToursResponse,
  ManagedTourResponse,
  ManagedToursResponse,
} from "../types/tour.types";

export const tourApi = {
  async getPublicTours(params: PublicToursParams = {}) {
    const response = await api.get<PublicToursResponse>(
      "/public/tours",
      { params },
    );

    return response.data.data;
  },

  async getPublicTourBySlug(slug: string) {
    const response = await api.get<PublicTourResponse>(
      `/public/tours/${encodeURIComponent(slug)}`,
    );

    return response.data.data.tour;
  },

  async getManagedTours(page = 1) {
    const response = await api.get<ManagedToursResponse>("/tours", {
      params: { page, limit: 100 },
    });
    return response.data.data;
  },

  async getAllManagedTours() {
    const firstPage = await tourApi.getManagedTours(1);
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) =>
        tourApi.getManagedTours(index + 2),
      ),
    );
    return [firstPage, ...remainingPages].flatMap((page) => page.items);
  },

  async setTourItinerary(tourId: string, defaultItineraryTemplateId: string | null) {
    const response = await api.patch<ManagedTourResponse>(`/tours/${tourId}`, {
      defaultItineraryTemplateId,
    });
    return response.data.data.tour;
  },
};
