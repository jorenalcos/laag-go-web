import api from "../../../lib/axios";

import type { MediaAsset, TourMediaAssociation } from "../types/tour.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const tourMediaApi = {
  async upload(file: File, onProgress: (percent: number) => void) {
    const body = new FormData();
    body.append("image", file);
    const response = await api.post<ApiResponse<MediaAsset>>("/media/upload", body, {
      // The shared API client defaults to JSON. Let the browser set the multipart
      // boundary so Multer can read the `image` field and its File payload.
      headers: { "Content-Type": undefined },
      onUploadProgress: (event) => {
        if (event.total) onProgress(Math.round((event.loaded / event.total) * 100));
      },
    });
    return response.data.data;
  },

  async getForTour(tourId: string) {
    const response = await api.get<ApiResponse<{ media: TourMediaAssociation[] }>>(`/media/tours/${encodeURIComponent(tourId)}`);
    return response.data.data.media;
  },

  async associate(tourId: string, mediaId: string) {
    const response = await api.post<ApiResponse<{ media: TourMediaAssociation }>>(
      `/media/tours/${encodeURIComponent(tourId)}`,
      { mediaId },
    );
    return response.data.data.media;
  },

  async reorder(tourId: string, mediaIds: string[]) {
    const response = await api.put<ApiResponse<{ media: TourMediaAssociation[] }>>(
      `/media/tours/${encodeURIComponent(tourId)}/order`,
      { mediaIds },
    );
    return response.data.data.media;
  },

  async remove(tourId: string, mediaId: string) {
    const response = await api.delete<ApiResponse<{ media: TourMediaAssociation[] }>>(
      `/media/tours/${encodeURIComponent(tourId)}/${encodeURIComponent(mediaId)}`,
    );
    return response.data.data.media;
  },
};
