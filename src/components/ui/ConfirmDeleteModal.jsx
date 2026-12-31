import { ModalFrame } from './ModalFrame';
import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as roomApi from '../../features/rooms/api/roomApi';
import * as messApi from '../../features/mess/api/messApi';

export function ConfirmDeleteModal() {
  const {
    activeLocation,
    city,
    activeModal,
    setActiveModal,
    deleteTarget,
    setDeleteTarget,
    refreshAuthenticatedData,
    refreshHomeFeed,
    refreshMesses,
    showToast,
  } = useAppState();

  if (activeModal !== 'confirm-delete' || !deleteTarget) return null;

  const closeConfirm = () => {
    setActiveModal(null);
    setDeleteTarget(null);
  };

  return (
    <ModalFrame
      label="Confirm Delete"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeConfirm();
      }}
      className="z-[70]"
    >
      <div className="dialog-body ConfirmDeleteModal">
        <h3 className="text-[18px] font-bold text-[#1c2423]">
          Delete {deleteTarget.type === 'mess' ? 'Mess' : 'Room'} Listing?
        </h3>
        <p className="text-[14px] text-[#525c59]">
          Are you sure you want to delete{' '}
          <strong className="text-[#1c2423]">{deleteTarget.title}</strong>?
        </p>
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={closeConfirm}
            className="h-11 rounded-lg bg-white border border-[#c6cfcb] text-[#1c2423] text-[14px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={async () => {
              try {
                if (deleteTarget.type === 'mess') {
                  await messApi.deleteMessListing(deleteTarget.id);
                } else {
                  await roomApi.deleteRoomListing(deleteTarget.id);
                }
                setActiveModal(null);
                setDeleteTarget(null);
                await Promise.allSettled([
                  refreshAuthenticatedData(),
                  refreshHomeFeed(activeLocation || city, 'All'),
                  refreshMesses(activeLocation || city, '', 'All'),
                ]);
                showToast('Listing deleted');
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Delete failed');
              }
            }}
            className="h-11 rounded-lg bg-brand text-white text-[14px] font-semibold"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </ModalFrame>
  );
}
