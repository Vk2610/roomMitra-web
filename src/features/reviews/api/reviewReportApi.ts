import { graphqlRequest } from '../../../lib/graphqlClient';
import type {
  Report,
  ReportReason,
  ReportTargetType,
  ReviewRating,
  ReviewSummaryPayload,
  ReviewTargetType,
} from '../types';

export async function fetchRoomReviews(listingId: string): Promise<ReviewSummaryPayload> {
  const data = await graphqlRequest<{ roomReviews: ReviewSummaryPayload }, { listingId: string }>(
    `query RoomReviews($listingId: ID!) {
      roomReviews(listingId: $listingId) {
        avgRating totalCount
        distribution { stars count percentage }
        reviews { id targetType targetId reviewerName stars feedbackTags note isVerifiedStay createdAt }
      }
    }`,
    { listingId }
  );
  return data.roomReviews;
}

export async function fetchMessReviews(messId: string): Promise<ReviewSummaryPayload> {
  const data = await graphqlRequest<{ messReviews: ReviewSummaryPayload }, { messId: string }>(
    `query MessReviews($messId: ID!) {
      messReviews(messId: $messId) {
        avgRating totalCount
        distribution { stars count percentage }
        reviews { id targetType targetId reviewerName stars feedbackTags note isVerifiedStay createdAt }
      }
    }`,
    { messId }
  );
  return data.messReviews;
}

export async function submitReview(params: {
  targetType: ReviewTargetType;
  targetId: string;
  stars: number;
  feedbackTags?: string[];
  note?: string;
}): Promise<ReviewRating> {
  const data = await graphqlRequest<
    { submitReview: ReviewRating },
    {
      targetType: ReviewTargetType;
      targetId: string;
      stars: number;
      feedbackTags?: string[];
      note?: string;
    }
  >(
    `mutation SubmitReview($targetType: ReviewTargetType!, $targetId: ID!, $stars: Int!, $feedbackTags: [String!], $note: String) {
      submitReview(targetType: $targetType, targetId: $targetId, stars: $stars, feedbackTags: $feedbackTags, note: $note) {
        id targetType targetId reviewerName stars feedbackTags note isVerifiedStay createdAt
      }
    }`,
    params
  );
  return data.submitReview;
}

export async function reportContent(params: {
  targetType: ReportTargetType;
  targetId: string;
  reason: ReportReason;
  details?: string;
}): Promise<Report> {
  const data = await graphqlRequest<
    { reportContent: Report },
    {
      targetType: ReportTargetType;
      targetId: string;
      reason: ReportReason;
      details?: string;
    }
  >(
    `mutation ReportContent($targetType: ReportTargetType!, $targetId: ID!, $reason: ReportReason!, $details: String) {
      reportContent(targetType: $targetType, targetId: $targetId, reason: $reason, details: $details) {
        id targetType targetId reason status createdAt
      }
    }`,
    params
  );
  return data.reportContent;
}
