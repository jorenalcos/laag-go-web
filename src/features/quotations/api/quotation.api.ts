import api from "../../../lib/axios";

import type {
  CreateQuotationInput,
  Quotation,
  QuotationListParams,
  QuotationListResponse,
  QuotationStatus,
  UpdateQuotationInput,
} from "../types/quotation.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const quotationApi = {
  async getAll(params: QuotationListParams = {}) {
    const response = await api.get<ApiResponse<QuotationListResponse>>(
      "/quotations",
      { params },
    );

    return response.data.data;
  },

  async getById(id: string) {
    const response = await api.get<ApiResponse<{ quotation: Quotation }>>(
      `/quotations/${id}`,
    );

    return response.data.data.quotation;
  },

  async create(payload: CreateQuotationInput) {
    const response = await api.post<ApiResponse<{ quotation: Quotation }>>(
      "/quotations",
      payload,
    );

    return response.data.data.quotation;
  },

  async update(id: string, payload: UpdateQuotationInput) {
    const response = await api.patch<ApiResponse<{ quotation: Quotation }>>(
      `/quotations/${id}`,
      payload,
    );

    return response.data.data.quotation;
  },

  async changeStatus(id: string, status: QuotationStatus) {
    const response = await api.patch<ApiResponse<{ quotation: Quotation }>>(
      `/quotations/${id}/status`,
      { status },
    );

    return response.data.data.quotation;
  },
};