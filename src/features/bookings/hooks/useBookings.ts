import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";

import { bookingApi } from "../api/booking.api";

import type {
  BookingListParams,
  BookingStatus,
  CreateBookingInput,
  UpdateBookingInput,
  RecordPaymentInput,
} from "../types/booking.types";

export const bookingKeys = {
  all: ["bookings"] as const,
  lists: () => [...bookingKeys.all, "list"] as const,
  list: (params: BookingListParams) => [...bookingKeys.lists(), params] as const,
  details: () => [...bookingKeys.all, "detail"] as const,
  detail: (id: string) => [...bookingKeys.details(), id] as const,
  payments: (id: string) => [...bookingKeys.all, "payments", id] as const,
};

export function useBookings(params: BookingListParams = {}, enabled = true) {
  return useQuery({ queryKey: bookingKeys.list(params), queryFn: () => bookingApi.getAll(params), enabled });
}

export function useBooking(id: string) {
  return useQuery({ queryKey: bookingKeys.detail(id), queryFn: () => bookingApi.getById(id), enabled: Boolean(id) });
}

export function useBookingPayments(id: string, enabled = true) {
  return useQuery({ queryKey: bookingKeys.payments(id), queryFn: () => bookingApi.getPayments(id), enabled: Boolean(id) && enabled });
}

export function useRecordBookingPayment() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: RecordPaymentInput }) => bookingApi.recordPayment(id, payload),
    onSuccess: async (_result, variables) => {
      await Promise.all([
        queryClient.invalidateQueries({ queryKey: bookingKeys.payments(variables.id) }),
        queryClient.invalidateQueries({ queryKey: bookingKeys.detail(variables.id) }),
      ]);
    },
  });
}

function useRefreshBookings() {
  const queryClient = useQueryClient();
  return (bookingId?: string) => {
    void queryClient.invalidateQueries({ queryKey: bookingKeys.lists() });
    if (bookingId) queryClient.invalidateQueries({ queryKey: bookingKeys.detail(bookingId) });
  };
}

export function useCreateBooking() {
  const refresh = useRefreshBookings();
  return useMutation({ mutationFn: (payload: CreateBookingInput) => bookingApi.create(payload), onSuccess: (booking) => refresh(booking.id) });
}

export function useUpdateBooking() {
  const refresh = useRefreshBookings();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, payload }: { id: string; payload: UpdateBookingInput }) => bookingApi.update(id, payload),
    onSuccess: (booking) => {
      queryClient.setQueryData(bookingKeys.detail(booking.id), booking);
      refresh(booking.id);
    },
  });
}

export function useChangeBookingStatus() {
  const refresh = useRefreshBookings();
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: BookingStatus }) => bookingApi.changeStatus(id, status),
    onSuccess: (booking) => {
      queryClient.setQueryData(bookingKeys.detail(booking.id), booking);
      refresh(booking.id);
    },
  });
}
