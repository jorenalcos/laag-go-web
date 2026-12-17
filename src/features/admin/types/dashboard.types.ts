export type InquiryStatus =
  | "NEW"
  | "REVIEWING"
  | "PROVIDER_ASSIGNED"
  | "QUOTED"
  | "ACCEPTED"
  | "LOST"
  | "CANCELLED";

export type QuotationStatus =
  | "DRAFT"
  | "SENT"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED";

export type BookingStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

interface StatusCounts<Status extends string> {
  total: number;
  byStatus: Record<Status, number>;
}

export interface DashboardSummary {
  overview: {
    inquiries: StatusCounts<InquiryStatus>;
    quotations: StatusCounts<QuotationStatus>;
    bookings: StatusCounts<BookingStatus>;
  };
  revenue: {
    total: string;
    currency: string;
    bookingCount: number;
  };
  recentActivity: {
    inquiries: {
      id: string;
      guestName: string;
      guestEmail: string;
      status: InquiryStatus;
      startDate: string | null;
      guestCount: number;
      createdAt: string;
      Tour: { title: string } | null;
    }[];
  };
  generatedAt: string;
}

export interface DashboardSummaryResponse {
  success: boolean;
  message?: string;
  data: DashboardSummary;
}
