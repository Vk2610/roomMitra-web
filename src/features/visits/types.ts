export type VisitStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'RESCHEDULE_REQUESTED'
  | 'CANCELLED'
  | 'COMPLETED';

export type VisitOutcome = 'PENDING' | 'JOINED' | 'NOT_JOINED';
export type VisitAction = 'ACCEPT' | 'RESCHEDULE';

export interface VisitRequest {
  id: string;
  listingId: string;
  propertyTitle: string;
  locality: string;
  visitorUserId: string;
  visitorName: string;
  listerUserId: string;
  visitDate: string;
  visitTimeSlot: string;
  status: VisitStatus;
  outcome: VisitOutcome;
  contactPhone?: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface VisitBookingPayload {
  conversationId: string;
  nextStepsMessage: string;
  visit: VisitRequest;
}
