import api from "../../../lib/axios";
import type {
  ApiEnvelope,
  CreateItineraryInput,
  ItineraryListParams,
  ItineraryListResult,
  ItineraryStatus,
  ItineraryTemplate,
  ItineraryStopInput,
  UpdateItineraryInput,
  UpdateItineraryStopInput,
} from "../types/itinerary.types";

export const itineraryApi = {
  async list(params: ItineraryListParams = {}) {
    const response = await api.get<ApiEnvelope<ItineraryListResult>>("/itineraries", {
      params: {
        page: params.page ?? 1,
        limit: params.limit ?? 20,
        ...(params.search?.trim() ? { search: params.search.trim() } : {}),
        ...(params.status ? { status: params.status } : {}),
        ...(params.isFeatured !== undefined
          ? { isFeatured: String(params.isFeatured) }
          : {}),
      },
    });
    return response.data.data;
  },

  async getById(id: string) {
    const response = await api.get<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(`/itineraries/${id}`);
    return response.data.data.itinerary;
  },

  async create(input: CreateItineraryInput) {
    const response = await api.post<ApiEnvelope<{ itinerary: ItineraryTemplate }>>("/itineraries", input);
    return response.data.data.itinerary;
  },

  async update(id: string, input: UpdateItineraryInput) {
    const response = await api.patch<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(`/itineraries/${id}`, input);
    return response.data.data.itinerary;
  },

  async updateStatus(id: string, status: ItineraryStatus) {
    const response = await api.patch<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(
      `/itineraries/${id}/status`,
      { status },
    );
    return response.data.data.itinerary;
  },

  async archive(id: string) {
    const response = await api.delete<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(`/itineraries/${id}`);
    return response.data.data.itinerary;
  },

  async addStop(id: string, input: ItineraryStopInput) {
    const response = await api.post<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(`/itineraries/${id}/stops`, input);
    return response.data.data.itinerary;
  },

  async updateStop(id: string, stopId: string, input: UpdateItineraryStopInput) {
    const response = await api.patch<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(
      `/itineraries/${id}/stops/${stopId}`,
      input,
    );
    return response.data.data.itinerary;
  },

  async deleteStop(id: string, stopId: string) {
    const response = await api.delete<ApiEnvelope<{ itinerary: ItineraryTemplate }>>(
      `/itineraries/${id}/stops/${stopId}`,
    );
    return response.data.data.itinerary;
  },
};
