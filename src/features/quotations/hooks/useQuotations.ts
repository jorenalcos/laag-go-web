import {
  useMutation,
  useQuery,
  useQueryClient,
} from "@tanstack/react-query";

import { quotationApi } from "../api/quotation.api";

import type {
  CreateQuotationInput,
  QuotationListParams,
  QuotationStatus,
  UpdateQuotationInput,
} from "../types/quotation.types";

export const quotationKeys = {
  all: ["quotations"] as const,
  lists: () => [...quotationKeys.all, "list"] as const,
  list: (params: QuotationListParams) =>
    [...quotationKeys.lists(), params] as const,
  details: () => [...quotationKeys.all, "detail"] as const,
  detail: (id: string) => [...quotationKeys.details(), id] as const,
};

export function useQuotations(params: QuotationListParams = {}) {
  return useQuery({
    queryKey: quotationKeys.list(params),
    queryFn: () => quotationApi.getAll(params),
  });
}

export function useQuotation(id: string) {
  return useQuery({
    queryKey: quotationKeys.detail(id),
    queryFn: () => quotationApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useCreateQuotation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (payload: CreateQuotationInput) =>
      quotationApi.create(payload),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() }),
  });
}

export function useUpdateQuotation() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateQuotationInput;
    }) => quotationApi.update(id, payload),
    onSuccess: (quotation) => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() });
      queryClient.setQueryData(quotationKeys.detail(quotation.id), quotation);
    },
  });
}

export function useChangeQuotationStatus() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, status }: { id: string; status: QuotationStatus }) =>
      quotationApi.changeStatus(id, status),
    onSuccess: (quotation) => {
      queryClient.invalidateQueries({ queryKey: quotationKeys.lists() });
      queryClient.setQueryData(quotationKeys.detail(quotation.id), quotation);
    },
  });
}