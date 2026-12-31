import { graphqlRequest } from '../../../lib/graphqlClient';
import type { VisitAction, VisitBookingPayload, VisitRequest } from '../types';

export const VISIT_FIELDS = `
  id listingId propertyTitle locality visitorUserId visitorName listerUserId
  visitDate visitTimeSlot status outcome contactPhone createdAt updatedAt
`;

export async function fetchMyScheduledVisits(): Promise<VisitRequest[]> {
  const data = await graphqlRequest<{ myScheduledVisits: VisitRequest[] }>(
    `query MyScheduledVisits { myScheduledVisits { ${VISIT_FIELDS} } }`
  );
  return Array.isArray(data?.myScheduledVisits) ? data.myScheduledVisits : [];
}

export async function bookVisit(params: {
  listingId: string;
  visitDate: string;
  visitTimeSlot: string;
  idempotencyKey: string;
}): Promise<VisitBookingPayload> {
  const data = await graphqlRequest<
    { bookVisit: VisitBookingPayload },
    {
      listingId: string;
      visitDate: string;
      visitTimeSlot: string;
      idempotencyKey: string;
    }
  >(
    `mutation BookVisit($listingId: ID!, $visitDate: String!, $visitTimeSlot: String!, $idempotencyKey: String!) {
      bookVisit(listingId: $listingId, visitDate: $visitDate, visitTimeSlot: $visitTimeSlot, idempotencyKey: $idempotencyKey) {
        conversationId
        nextStepsMessage
        visit { ${VISIT_FIELDS} }
      }
    }`,
    params
  );
  return data.bookVisit;
}

export async function respondToVisit(
  visitId: string,
  action: VisitAction
): Promise<VisitRequest> {
  const data = await graphqlRequest<
    { respondToVisit: VisitRequest },
    { visitId: string; action: VisitAction }
  >(
    `mutation RespondToVisit($visitId: ID!, $action: VisitAction!) {
      respondToVisit(visitId: $visitId, action: $action) { ${VISIT_FIELDS} }
    }`,
    { visitId, action }
  );
  return data.respondToVisit;
}

export async function cancelVisit(visitId: string): Promise<VisitRequest> {
  const data = await graphqlRequest<{ cancelVisit: VisitRequest }, { visitId: string }>(
    `mutation CancelVisit($visitId: ID!) { cancelVisit(visitId: $visitId) { ${VISIT_FIELDS} } }`,
    { visitId }
  );
  return data.cancelVisit;
}

export async function confirmVisitOutcome(params: {
  visitId: string;
  joined: boolean;
  markListingCompleted?: boolean;
}): Promise<VisitRequest> {
  const data = await graphqlRequest<
    { confirmVisitOutcome: VisitRequest },
    { visitId: string; joined: boolean; markListingCompleted: boolean }
  >(
    `mutation ConfirmVisitOutcome($visitId: ID!, $joined: Boolean!, $markListingCompleted: Boolean) {
      confirmVisitOutcome(visitId: $visitId, joined: $joined, markListingCompleted: $markListingCompleted) {
        ${VISIT_FIELDS}
      }
    }`,
    {
      visitId: params.visitId,
      joined: params.joined,
      markListingCompleted: Boolean(params.markListingCompleted),
    }
  );
  return data.confirmVisitOutcome;
}
