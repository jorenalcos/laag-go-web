import api from "../../../lib/axios";

import type {
  Booking,
  BookingListParams,
  BookingListResponse,
  BookingStatus,
  CreateBookingInput,
  UpdateBookingInput,
  BookingPayments,
  RecordPaymentInput,
} from "../types/booking.types";

interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
}

export const bookingApi = {
  async getPayments(id: string) {
    const response = await api.get<ApiResponse<BookingPayments>>(`/bookings/${id}/payments`);
    return response.data.data;
  },

  async recordPayment(id: string, payload: RecordPaymentInput) {
    const response = await api.post<ApiResponse<BookingPayments>>(`/bookings/${id}/payments`, payload);
    return response.data.data;
  },

  async getAll(params: BookingListParams = {}) {
    const response = await api.get<ApiResponse<BookingListResponse>>("/bookings", { params });
    return response.data.data;
  },

  async getById(id: string) {
    const response = await api.get<ApiResponse<{ booking: Booking }>>(`/bookings/${id}`);
    return response.data.data.booking;
  },

  async create(payload: CreateBookingInput) {
    const response = await api.post<ApiResponse<{ booking: Booking }>>("/bookings", payload);
    return response.data.data.booking;
  },

  async update(id: string, payload: UpdateBookingInput) {
    const response = await api.patch<ApiResponse<{ booking: Booking }>>(`/bookings/${id}`, payload);
    return response.data.data.booking;
  },

  async changeStatus(id: string, status: BookingStatus) {
    const response = await api.patch<ApiResponse<{ booking: Booking }>>(
      `/bookings/${id}/status`,
      { status },
    );
    return response.data.data.booking;
  },
};
