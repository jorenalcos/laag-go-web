import api from "../../../lib/axios";

import type {
  ApiResponse,
  PublicToursData,
  PublicToursParams,
} from "../types/tour.types";

export const tourService = {
  async getPublicTours(
    params: PublicToursParams = {},
  ): Promise<PublicToursData> {
    const response = await api.get<ApiResponse<PublicToursData>>(
      "/public/tours",
      {
        params: {
          page: params.page ?? 1,
          limit: params.limit ?? 12,
          ...(params.search?.trim()
            ? { search: params.search.trim() }
            : {}),
        },
      },
    );

    return response.data.data;
  },
};
