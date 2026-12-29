import {
  useQuery,
  useMutation,
  useQueryClient,
} from "@tanstack/react-query";

import { inquiryApi } from "../api/inquiry.api";

import type {
  InquiryListParams,
  UpdateInquiryInput,
  AssignInquiryInput,
  CreatePublicInquiryInput,
} from "../types/inquiry.types";

export const inquiryKeys = {
  all: ["inquiries"] as const,

  lists: () => [...inquiryKeys.all, "list"] as const,

  list: (params: InquiryListParams) =>
    [...inquiryKeys.lists(), params] as const,

  details: () => [...inquiryKeys.all, "detail"] as const,

  detail: (id: string) =>
    [...inquiryKeys.details(), id] as const,

  assignments: (id: string, page: number, limit: number) =>
    [...inquiryKeys.all, "assignments", id, page, limit] as const,
};

export function useInquiries(params: InquiryListParams = {}) {
  return useQuery({
    queryKey: inquiryKeys.list(params),
    queryFn: () => inquiryApi.getAll(params),
  });
}

export function useCreatePublicInquiry() {
  return useMutation({
    mutationFn: (payload: CreatePublicInquiryInput) =>
      inquiryApi.createPublic(payload),
  });
}

export function useInquiry(id: string) {
  return useQuery({
    queryKey: inquiryKeys.detail(id),
    queryFn: () => inquiryApi.getById(id),
    enabled: Boolean(id),
  });
}

export function useInquiryAssignmentHistory(
  id: string,
  page = 1,
  limit = 20,
) {
  return useQuery({
    queryKey: inquiryKeys.assignments(id, page, limit),
    queryFn: () =>
      inquiryApi.getAssignmentHistory(id, { page, limit }),
    enabled: Boolean(id),
  });
}

export function useUpdateInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: UpdateInquiryInput;
    }) => inquiryApi.update(id, payload),

    onSuccess: (inquiry) => {
      queryClient.invalidateQueries({
        queryKey: inquiryKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: inquiryKeys.detail(inquiry.id),
      });
    },
  });
}

export function useAssignInquiry() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({
      id,
      payload,
    }: {
      id: string;
      payload: AssignInquiryInput;
    }) => inquiryApi.assign(id, payload),

    onSuccess: (inquiry) => {
      queryClient.invalidateQueries({
        queryKey: inquiryKeys.lists(),
      });

      queryClient.invalidateQueries({
        queryKey: inquiryKeys.detail(inquiry.id),
      });

      queryClient.invalidateQueries({
        queryKey: [...inquiryKeys.all, "assignments", inquiry.id],
      });
    },
  });
}

export function useAssignableUsers(enabled = true) {
  return useQuery({
    queryKey: [...inquiryKeys.all, "assignable-users"],
    queryFn: inquiryApi.listAssignableUsers,
    enabled,
  });
}

