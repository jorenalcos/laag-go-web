export type InquiryStatus =
  | "NEW"
  | "REVIEWING"
  | "PROVIDER_ASSIGNED"
  | "QUOTED"
  | "ACCEPTED"
  | "LOST"
  | "CANCELLED";

export interface CreatePublicInquiryInput {
  tourId?: string;
  itinerary?: {
    type: "TEMPLATE";
    templateId: string;
    name: string;
    durationDays: number;
  };
  guestName: string;
  guestEmail: string;
  guestPhone?: string;
  startDate?: string;
  endDate?: string;
  guestCount?: number;
  pickupLocation?: string;
  specialRequests?: string;
}

export interface CreatePublicInquiryResponse {
  success: boolean;
  message?: string;
  data: { inquiry: Inquiry };
}

export interface Inquiry {
  id: string;

  guestName: string;
  guestEmail: string;
  guestPhone: string | null;

  startDate: string | null;
  endDate: string | null;
  guestCount: number;

  pickupLocation: string | null;
  specialRequests: string | null;

  status: InquiryStatus;

  tourId: string | null;
  assignedUserId: string | null;
  assignedOrganizationId: string | null;
  internalNotes: string | null;

  createdAt: string;
  updatedAt: string;

  Tour: {
    id: string;
    title: string;
    slug?: string;
  } | null;

  GuestItinerary: {
    id: string;
    name: string;
    durationDays: number;
    notes: string | null;
    GuestItineraryStop: {
      id: string;
      dayNumber: number;
      sortOrder: number;
      name: string;
      description: string | null;
      location: string | null;
      durationMinutes: number | null;
    }[];
  } | null;
}

export interface InquiryPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface InquiryListParams {
  page?: number;
  limit?: number;
  status?: InquiryStatus;
  search?: string;
}

export interface InquiryListResponse {
  items: Inquiry[];
  pagination: InquiryPagination;
}

export interface UpdateInquiryInput {
  status?: InquiryStatus;
  assignedOrganizationId?: string | null;
  internalNotes?: string | null;
}

export interface AssignInquiryInput {
  assignedUserId: string;
}

export interface AssignableUser {
  id: string;
  name: string;
  email: string;
  Role: { code: "ADMIN" | "OPERATOR" };
}

export interface InquiryAssignment {
  id: string;
  inquiryId: string;
  assignedUserId: string;
  assignedById: string;
  assignedAt: string;

  AssignedUser: {
    id: string;
    name: string;
    email: string;
  };

  AssignedBy: {
    id: string;
    name: string;
    email: string;
  };
}

export interface AssignmentHistoryResponse {
  assignments: InquiryAssignment[];
  pagination: InquiryPagination;
}
