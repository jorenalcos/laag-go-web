export type DestinationStatus = "ACTIVE" | "INACTIVE" | "ARCHIVED";

export interface DestinationMedia {
  id: string;
  publicId: string;
  secureUrl: string;
  format: string;
  width: number;
  height: number;
  bytes: number;
  createdAt: string;
}

export interface Destination {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  country: string;
  region: string | null;
  city: string | null;
  status: DestinationStatus;
  coverMediaId: string | null;
  CoverMedia: DestinationMedia | null;
  publishedTourCount?: number;
  _count?: { TourDestination: number };
  createdAt: string;
  updatedAt: string;
}

export interface DestinationInput {
  name: string;
  description: string | null;
  country: string;
  region: string | null;
  city: string | null;
  coverMediaId: string | null;
}

export interface DestinationResponse { success: boolean; data: { destination: Destination } }
export interface DestinationsResponse { success: boolean; data: { destinations: Destination[] } }
