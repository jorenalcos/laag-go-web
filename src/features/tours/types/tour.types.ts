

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

export interface MediaAsset {
  id: string;
  publicId: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  createdAt: string;
}

export interface TourMediaAssociation {
  id: string;
  tourId: string;
  mediaId: string;
  sortOrder: number;
  createdAt: string;
  MediaAsset: MediaAsset;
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
  TourMedia: TourMediaAssociation[];
  TourDestination: { destinationId: string; Destination: { id: string; slug: string; name: string } }[];
}

export type TourStatus = "DRAFT" | "PUBLISHED" | "ARCHIVED";
export type TourPriceBasis = "PER_PERSON" | "PER_GROUP" | "CUSTOM_QUOTE";

export interface ManagedTourSummary {
  id: string;
  organizationId: string;
  title: string;
  slug: string;
  description: string | null;
  currency: string;
  priceBasis: TourPriceBasis;
  basePrice: string | null;
  durationDays: number;
  status: TourStatus;
  defaultItineraryTemplateId: string | null;
  createdAt: string;
  updatedAt: string;
  TourMedia: TourMediaAssociation[];
  TourDestination: { destinationId: string; Destination: { id: string; slug: string; name: string } }[];
}

export interface ManagedTourParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: TourStatus;
  priceBasis?: TourPriceBasis;
}

export interface CreateTourInput {
  title: string;
  description?: string | null;
  currency: string;
  priceBasis: TourPriceBasis;
  basePrice: number | null;
  durationDays: number;
  defaultItineraryTemplateId: string | null;
}

export type UpdateTourInput = Partial<CreateTourInput>;

export interface ManagedToursResponse {
  success: boolean;
  data: {
    items: ManagedTourSummary[];
    pagination: TourPagination;
  };
}

export interface ManagedTourListResponse {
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
  destination?: string;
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
