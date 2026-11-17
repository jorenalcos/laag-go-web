import api from "../../../lib/axios";

import type {
  PublicTourResponse,
  PublicToursParams,
  PublicToursResponse,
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
};
