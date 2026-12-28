export type ItineraryStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";

export interface ItineraryStop {
  id: string;
  templateId: string;
  dayNumber: number;
  sortOrder: number;
  name: string;
  description: string | null;
  location: string | null;
  durationMinutes: number | null;
}

export interface ItineraryTemplate {
  id: string;
  organizationId: string | null;
  name: string;
  description: string | null;
  durationDays: number;
  status: ItineraryStatus;
  isFeatured: boolean;
  createdAt: string;
  updatedAt: string;
  ItineraryTemplateStop: ItineraryStop[];
}

export interface ItineraryListParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: ItineraryStatus;
  isFeatured?: boolean;
}

export interface ItineraryListResult {
  items: ItineraryTemplate[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

export interface ItineraryStopInput {
  dayNumber: number;
  sortOrder: number;
  name: string;
  description?: string | null;
  location?: string | null;
  durationMinutes?: number | null;
}

export interface CreateItineraryInput {
  name: string;
  description?: string | null;
  durationDays: number;
  isFeatured: boolean;
  stops: ItineraryStopInput[];
}

export interface UpdateItineraryInput {
  name?: string;
  description?: string | null;
  durationDays?: number;
  isFeatured?: boolean;
}

export interface UpdateItineraryStopInput {
  dayNumber?: number;
  sortOrder?: number;
  name?: string;
  description?: string | null;
  location?: string | null;
  durationMinutes?: number | null;
}

export interface ApiEnvelope<T> {
  success: boolean;
  message?: string;
  data: T;
}
