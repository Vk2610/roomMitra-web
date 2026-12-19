import React from 'react';
import { CityPickerModal } from '../../features/rooms/components/CityPickerModal';
import { HoverPeekModal } from '../../features/rooms/components/HoverPeekModal';
import { EditRoomModal } from '../../features/rooms/components/EditRoomModal';
import { MessDetailModal } from '../../features/mess/components/MessDetailModal';
import { EditMessModal } from '../../features/mess/components/EditMessModal';
import { ScheduleVisitModal } from '../../features/visits/components/ScheduleVisitModal';
import { VacancyCheckInModal } from '../../features/visits/components/VacancyCheckInModal';
import { EditProfileModal } from '../../features/auth/components/EditProfileModal';
import { DeleteAccountModal } from '../../features/auth/components/DeleteAccountModal';
import { WriteReviewModal } from '../../features/reviews/components/WriteReviewModal';
import { ReportContentModal } from '../../features/reviews/components/ReportContentModal';
import { NotificationPrefsModal } from '../../features/notifications/components/NotificationPrefsModal';
import { ConfirmDeleteModal } from '../ui/ConfirmDeleteModal';

export function Modals() {
  return (
    <>
      <CityPickerModal />
      <ScheduleVisitModal />
      <HoverPeekModal />
      <WriteReviewModal />
      <MessDetailModal />
      <EditProfileModal />
      <DeleteAccountModal />
      <VacancyCheckInModal />
      <ReportContentModal />
      <NotificationPrefsModal />
      <EditRoomModal />
      <EditMessModal />
      <ConfirmDeleteModal />
    </>
  );
}
