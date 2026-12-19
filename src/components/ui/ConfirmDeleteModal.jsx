import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as roomApi from '../../features/rooms/api/roomApi';
import * as messApi from '../../features/mess/api/messApi';

export function ConfirmDeleteModal() {
  const {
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

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[400px] bg-white rounded-[26px] border border-gray-200 p-6 space-y-4 shadow-2xl">
        <h3 className="text-[18px] font-bold text-gray-900">
          Delete {deleteTarget.type === 'mess' ? 'Mess' : 'Room'} Listing?
        </h3>
        <p className="text-[13.5px] text-gray-600">
          Are you sure you want to delete{' '}
          <strong className="text-gray-900">{deleteTarget.title}</strong>?
        </p>
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => {
              setActiveModal(null);
              setDeleteTarget(null);
            }}
            className="h-11 rounded-full bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold"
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
                  refreshHomeFeed(city, 'All'),
                  refreshMesses(city, '', 'All'),
                ]);
                showToast('Listing deleted');
              } catch (err) {
                showToast(err instanceof Error ? err.message : 'Delete failed');
              }
            }}
            className="h-11 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
          >
            Yes, Delete
          </button>
        </div>
      </div>
    </div>
  );
}
