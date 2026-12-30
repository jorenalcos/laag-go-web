export type BookingStatus =
  | "PENDING_CONFIRMATION"
  | "CONFIRMED"
  | "COMPLETED"
  | "CANCELLED";

export type PaymentMethod = "CASH" | "BANK_TRANSFER" | "GCASH" | "OTHER";
export interface BookingPayment {
  id: string;
  bookingId: string;
  amount: string;
  currency: string;
  method: PaymentMethod;
  status: "RECORDED" | "VOIDED";
  referenceNo: string | null;
  notes: string | null;
  paidAt: string;
  createdAt: string;
  RecordedBy: { id: string; name: string };
}
export interface BookingPayments {
  bookingTotal: string;
  totalPaid: string;
  balance: string;
  currency: string;
  payments: BookingPayment[];
}
export interface RecordPaymentInput {
  amount: number;
  method: PaymentMethod;
  paidAt: string;
  referenceNo?: string | null;
  notes?: string | null;
}

export interface BookingInquiry {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  startDate: string | null;
  endDate: string | null;
  guestCount: number;
  status: string;
}

export interface BookingQuotationItem {
  id: string;
  description: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
}

export interface BookingQuotation {
  id: string;
  version: number;
  status: string;
  currency: string;
  sellingTotal: string;
  QuotationItem: BookingQuotationItem[];
}

export interface Booking {
  id: string;
  inquiryId: string;
  quotationId: string;
  organizationId: string;
  status: BookingStatus;
  currency: string;
  agreedTotal: string;
  providerCost: string;
  requiredDeposit: string | null;
  commissionMethod: "PERCENTAGE" | "FIXED_PER_BOOKING" | "NET_RATE" | null;
  commissionRate: string | null;
  commissionAmount: string | null;
  confirmedAt: string | null;
  completedAt: string | null;
  cancelledAt: string | null;
  internalNotes: string | null;
  createdAt: string;
  updatedAt: string;
  Inquiry: BookingInquiry;
  Quotation: BookingQuotation;
}

export interface BookingListParams {
  page?: number;
  limit?: number;
  status?: BookingStatus;
  inquiryId?: string;
  quotationId?: string;
}

export interface BookingPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface BookingListResponse {
  bookings: Booking[];
  pagination: BookingPagination;
}

export interface CreateBookingInput {
  quotationId: string;
  providerCost: number;
  internalNotes?: string | null;
}

export interface UpdateBookingInput {
  internalNotes?: string | null;
}
