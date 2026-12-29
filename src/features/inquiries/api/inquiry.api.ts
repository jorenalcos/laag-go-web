import api from "../../../lib/axios";

import type {
  Inquiry,
  InquiryListParams,
  InquiryListResponse,
  UpdateInquiryInput,
  AssignInquiryInput,
  AssignmentHistoryResponse,
  CreatePublicInquiryInput,
  CreatePublicInquiryResponse,
  AssignableUser,
} from "../types/inquiry.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const inquiryApi = {
  async createPublic(payload: CreatePublicInquiryInput) {
    const response = await api.post<CreatePublicInquiryResponse>(
      "/public/inquiries",
      payload,
    );

    return response.data;
  },

  async getAll(params: InquiryListParams = {}) {
    const response = await api.get<ApiResponse<InquiryListResponse>>(
      "/inquiries",
      { params },
    );

    return response.data.data;
  },

  async getById(id: string) {
    const response = await api.get<
      ApiResponse<{ inquiry: Inquiry }>
    >(`/inquiries/${id}`);

    return response.data.data.inquiry;
  },

  async update(id: string, payload: UpdateInquiryInput) {
    const response = await api.patch<
      ApiResponse<{ inquiry: Inquiry }>
    >(`/inquiries/${id}`, payload);

    return response.data.data.inquiry;
  },

  async assign(id: string, payload: AssignInquiryInput) {
    const response = await api.post<
      ApiResponse<{ inquiry: Inquiry }>
    >(`/inquiries/${id}/assign`, payload);

    return response.data.data.inquiry;
  },

  async listAssignableUsers() {
    const response = await api.get<ApiResponse<{ operators: AssignableUser[] }>>("/inquiries/operators");
    return response.data.data.operators;
  },

  async getAssignmentHistory(
    id: string,
    params: { page?: number; limit?: number } = {},
  ) {
    const response = await api.get<
      ApiResponse<AssignmentHistoryResponse>
    >(`/inquiries/${id}/assignments`, { params });

    return response.data.data;
  },
};
