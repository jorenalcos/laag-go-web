export type QuotationStatus =
  | "DRAFT"
  | "SENT"
  | "ACCEPTED"
  | "REJECTED"
  | "EXPIRED"
  | "CANCELLED";

export interface QuotationInquiry {
  id: string;
  guestName: string;
  guestEmail: string;
  guestPhone: string | null;
  startDate: string | null;
  endDate: string | null;
  guestCount: number;
  status: string;
  tourId: string | null;
  createdAt: string;
}

export interface QuotationItem {
  id: string;
  quotationId: string;
  description: string;
  quantity: string;
  unitPrice: string;
  lineTotal: string;
}

export interface Quotation {
  id: string;
  inquiryId: string;
  version: number;
  status: QuotationStatus;
  sellingTotal: string;
  currency: string;
  validUntil: string | null;
  terms: string | null;
  sentAt: string | null;
  acceptedAt: string | null;
  createdAt: string;
  updatedAt: string;
  QuotationItem: QuotationItem[];
  Inquiry: QuotationInquiry;
}

export interface QuotationItemInput {
  description: string;
  quantity: number;
  unitPrice: number;
}

export interface CreateQuotationInput {
  inquiryId: string;
  items: QuotationItemInput[];
  currency: string;
  validUntil?: string | null;
  terms?: string | null;
}

export interface UpdateQuotationInput {
  items: QuotationItemInput[];
  currency: string;
  validUntil: string | null;
  terms: string | null;
}

export interface QuotationListParams {
  page?: number;
  limit?: number;
  status?: QuotationStatus;
  inquiryId?: string;
}

export interface QuotationPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface QuotationListResponse {
  items: Quotation[];
  pagination: QuotationPagination;
}
