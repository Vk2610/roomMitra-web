import React from 'react';

export type VisitLifecycleStatus =
  | 'PENDING'
  | 'CONFIRMED'
  | 'ACCEPTED'
  | 'RESCHEDULE_REQUESTED'
  | 'CANCELLED'
  | 'COMPLETED';

export interface ActiveVisitMatch {
  id: string;
  listingId: string;
  visitorUserId?: string | null;
  status?: VisitLifecycleStatus;
  apiStatus?: VisitLifecycleStatus;
}

const BLOCKING_STATUSES = new Set<VisitLifecycleStatus>([
  'PENDING',
  'CONFIRMED',
  'ACCEPTED',
  'RESCHEDULE_REQUESTED',
  'COMPLETED',
]);

export function findBlockingVisitForRoom<T extends ActiveVisitMatch>(
  visits: T[],
  listingId: string,
  currentUserId?: string | null
): T | null {
  if (!currentUserId || !listingId || !Array.isArray(visits)) return null;
  return (
    visits.find((v) => {
      const st = v.apiStatus || v.status;
      return (
        v.listingId === listingId &&
        v.visitorUserId === currentUserId &&
        Boolean(st && BLOCKING_STATUSES.has(st))
      );
    }) || null
  );
}

export function getBookVisitButtonState(
  blockingVisit: ActiveVisitMatch | null,
  availableOccupancy: number
): { disabled: boolean; label: string } {
  if (blockingVisit) {
    const st = blockingVisit.apiStatus || blockingVisit.status;
    if (st === 'CONFIRMED' || st === 'ACCEPTED') {
      return { disabled: true, label: 'Visit Scheduled' };
    }
    if (st === 'COMPLETED') {
      return { disabled: true, label: 'Visit Completed' };
    }
    return { disabled: true, label: 'Visit Requested' };
  }
  if (availableOccupancy <= 0) {
    return { disabled: true, label: 'Currently Full' };
  }
  return { disabled: false, label: 'Book Visit' };
}

export interface RoomDetailActionFooterProps {
  blockingVisit: ActiveVisitMatch | null;
  availableOccupancy: number;
  onBookVisit: () => void;
  onMessage: () => void;
  compact?: boolean;
}

export function RoomDetailActionFooter({
  blockingVisit,
  availableOccupancy,
  onBookVisit,
  onMessage,
  compact = false,
}: RoomDetailActionFooterProps) {
  const btnState = getBookVisitButtonState(blockingVisit, availableOccupancy);
  const heightClass = compact ? 'h-11' : 'h-12';

  return (
    <div className="flex items-center gap-3">
      <button
        type="button"
        disabled={btnState.disabled}
        onClick={() => {
          if (!btnState.disabled) onBookVisit();
        }}
        className={`flex-1 ${heightClass} rounded-lg text-[15px] font-semibold transition-all ${
          btnState.disabled
            ? 'cursor-not-allowed bg-[#e9eeec] border border-[#d5dbd8] text-[#606866]'
            : 'bg-brand text-white hover:bg-brand-hover active:scale-[0.98]'
        }`}
      >
        {btnState.label}
      </button>
      <button
        type="button"
        onClick={onMessage}
        className={`flex-1 ${heightClass} rounded-lg text-[15px] font-semibold transition-all active:scale-[0.98] ${
          btnState.disabled
            ? 'bg-brand text-white hover:bg-brand-hover'
            : 'bg-white border border-brand text-[#1c2423] hover:bg-[#f7f8f8]'
        }`}
      >
        Message
      </button>
    </div>
  );
}
