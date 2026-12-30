import api from "../../../lib/axios";
import type { Destination, DestinationInput, DestinationResponse, DestinationsResponse, DestinationStatus } from "../types/destination.types";

export const destinationApi = {
  async getAdminDestinations() {
    const response = await api.get<DestinationsResponse>("/destinations");
    return response.data.data.destinations;
  },
  async getPublicDestinations() {
    const response = await api.get<DestinationsResponse>("/public/destinations");
    return response.data.data.destinations;
  },
  async getPublicDestination(slug: string) {
    const response = await api.get<DestinationResponse>(`/public/destinations/${encodeURIComponent(slug)}`);
    return response.data.data.destination;
  },
  async create(payload: DestinationInput) {
    const response = await api.post<DestinationResponse>("/destinations", payload);
    return response.data.data.destination;
  },
  async update(id: string, payload: Partial<DestinationInput>) {
    const response = await api.patch<DestinationResponse>(`/destinations/${encodeURIComponent(id)}`, payload);
    return response.data.data.destination;
  },
  async setStatus(id: string, status: DestinationStatus) {
    const response = await api.patch<DestinationResponse>(`/destinations/${encodeURIComponent(id)}/status`, { status });
    return response.data.data.destination;
  },
  async uploadCover(file: File, onProgress: (percent: number) => void) {
    const body = new FormData();
    body.append("image", file);
    const response = await api.post<{ success: boolean; data: Destination["CoverMedia"] }>("/media/destinations/upload", body, {
      headers: { "Content-Type": undefined },
      onUploadProgress: (event) => { if (event.total) onProgress(Math.round((event.loaded / event.total) * 100)); },
    });
    return response.data.data;
  },
};
