

export interface ItineraryTemplateStop {
  id: string;
  templateId: string;
  dayNumber: number;
  sortOrder: number;
  name: string;
  description: string | null;
  location: string | null;
  durationMinutes: number | null;
}

export interface PublicItineraryTemplate {
  id: string;
  name: string;
  description: string | null;
  durationDays: number;
  status: string;
  isFeatured: boolean;
  ItineraryTemplateStop: ItineraryTemplateStop[];
}

export interface PublicTour {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  description: string | null;
  currency: string;
  priceBasis: "PER_PERSON" | "PER_GROUP" | "CUSTOM_QUOTE";
  basePrice: string | null;
  durationDays: number;
  status: "PUBLISHED";
  createdAt: string;
  updatedAt: string;
  defaultItineraryTemplateId: string | null;
  ItineraryTemplate: PublicItineraryTemplate | null; // Expand this when the API returns itinerary data.
}

export interface ManagedTourSummary {
  id: string;
  title: string;
  durationDays: number;
  status: "DRAFT" | "PUBLISHED" | "ARCHIVED";
  defaultItineraryTemplateId: string | null;
}

export interface ManagedToursResponse {
  success: boolean;
  data: {
    items: ManagedTourSummary[];
    pagination: TourPagination;
  };
}

export interface ManagedTourResponse {
  success: boolean;
  data: { tour: ManagedTourSummary };
}

export interface PublicToursParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface TourPagination {
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface PublicToursData {
  items: PublicTour[];
  pagination: TourPagination;
}

export interface PublicToursResponse {
  success: boolean;
  data: PublicToursData;
}

export interface PublicTourResponse {
  success: boolean;
  data: {
    tour: PublicTour;
  };
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}
