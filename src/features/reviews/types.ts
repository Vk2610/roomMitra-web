export type ReviewTargetType = 'ROOM' | 'MESS';

export interface StarBucket {
  stars: number;
  count: number;
  percentage: number;
}

export interface ReviewRating {
  id: string;
  targetType: ReviewTargetType;
  targetId: string;
  reviewerName: string;
  stars: number;
  feedbackTags: string[];
  note?: string | null;
  isVerifiedStay: boolean;
  createdAt: string;
}

export interface ReviewSummaryPayload {
  avgRating: number;
  totalCount: number;
  distribution: StarBucket[];
  reviews: ReviewRating[];
}

export type ReportTargetType = 'ROOM_LISTING' | 'MESS_LISTING' | 'REVIEW';
export type ReportReason =
  | 'FAKE_LISTING'
  | 'INCORRECT_INFO'
  | 'NO_LONGER_AVAILABLE'
  | 'ABUSIVE_REVIEW'
  | 'MISLEADING';

export interface Report {
  id: string;
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  status: string;
  createdAt: string;
}
