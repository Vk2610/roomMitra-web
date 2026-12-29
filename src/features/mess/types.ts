import type { PhotoInput } from '../rooms/types';

export type DietType = 'ALL' | 'VEG' | 'NON_VEG' | 'VEG_AND_NON_VEG';
export type MessPosterRole = 'MESS_OWNER';
export type MessEnquiryType = 'TRIAL_MEAL' | 'MONTHLY_TIFFIN';

export interface MessPhoto {
  id: string;
  imageUrl: string;
  label: string;
  uploadedBy: MessPosterRole;
  displayOrder: number;
}

export interface MessListing {
  id: string;
  name: string;
  city: string;
  locality: string;
  postedByRole: MessPosterRole;
  dietType: Exclude<DietType, 'ALL'>;
  timings: string;
  dailyRate: number;
  monthlyTiffinRate: number;
  mealPlans?: string | null;
  menuHighlight: string;
  subscriptionDetails?: string | null;
  contactPhone?: string | null;
  approxLat?: number | null;
  approxLng?: number | null;
  avgRating: number;
  reviewCount: number;
  photos: MessPhoto[];
  createdAt: string;
}

export interface CreateMessInput {
  name: string;
  city: string;
  locality: string;
  dietType: Exclude<DietType, 'ALL'>;
  timings: string;
  dailyRate: number;
  monthlyTiffinRate: number;
  mealPlans?: string | null;
  menuHighlight: string;
  subscriptionDetails?: string | null;
  contactPhone?: string | null;
  approxLat?: number | null;
  approxLng?: number | null;
  photos: PhotoInput[];
  idempotencyKey: string;
}

export interface MessEnquiry {
  id: string;
  messId: string;
  enquiryType: MessEnquiryType;
  message?: string | null;
  createdAt: string;
}
