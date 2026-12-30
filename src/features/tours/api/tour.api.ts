import api from "../../../lib/axios";

import type {
  PublicTourResponse,
  PublicToursParams,
  PublicToursResponse,
  ManagedTourResponse,
  ManagedToursResponse,
  CreateTourInput,
  ManagedTourParams,
  TourStatus,
  UpdateTourInput,
} from "../types/tour.types";

export const tourApi = {
  async getPublicTours(params: PublicToursParams = {}) {
    const response = await api.get<PublicToursResponse>(
      "/public/tours",
      { params: { ...params, ...(params.destination ? { destination: params.destination } : {}) } },
    );

    return response.data.data;
  },

  async getPublicTourBySlug(slug: string) {
    const response = await api.get<PublicTourResponse>(
      `/public/tours/${encodeURIComponent(slug)}`,
    );

    return response.data.data.tour;
  },

  async getManagedTours(params: ManagedTourParams = {}) {
    const response = await api.get<ManagedToursResponse>("/tours", {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.priceBasis ? { priceBasis: params.priceBasis } : {}),
      },
    });
    return response.data.data;
  },

  async getAllManagedTours() {
    const firstPage = await tourApi.getManagedTours({ page: 1, limit: 100 });
    const remainingPages = await Promise.all(
      Array.from({ length: Math.max(0, firstPage.pagination.totalPages - 1) }, (_, index) =>
        tourApi.getManagedTours({ page: index + 2, limit: 100 }),
      ),
    );
    return [firstPage, ...remainingPages].flatMap((page) => page.items);
  },

  async getManagedTour(id: string) {
    const response = await api.get<ManagedTourResponse>(`/tours/${encodeURIComponent(id)}`);
    return response.data.data.tour;
  },

  async createManagedTour(payload: CreateTourInput) {
    const response = await api.post<ManagedTourResponse>("/tours", payload);
    return response.data.data.tour;
  },

  async updateManagedTour(id: string, payload: UpdateTourInput) {
    const response = await api.patch<ManagedTourResponse>(`/tours/${encodeURIComponent(id)}`, payload);
    return response.data.data.tour;
  },

  async updateManagedTourStatus(id: string, status: TourStatus) {
    const response = await api.patch<ManagedTourResponse>(
      `/tours/${encodeURIComponent(id)}/status`,
      { status },
    );
    return response.data.data.tour;
  },

  async archiveManagedTour(id: string) {
    const response = await api.delete<ManagedTourResponse>(`/tours/${encodeURIComponent(id)}`);
    return response.data.data.tour;
  },

  async setTourItinerary(tourId: string, defaultItineraryTemplateId: string | null) {
    const response = await api.patch<ManagedTourResponse>(`/tours/${tourId}`, {
      defaultItineraryTemplateId,
    });
    return response.data.data.tour;
  },

  async setTourDestinations(tourId: string, destinationIds: string[]) {
    const response = await api.patch<ManagedTourResponse>(`/tours/${encodeURIComponent(tourId)}/destinations`, { destinationIds });
    return response.data.data.tour;
  },
};
