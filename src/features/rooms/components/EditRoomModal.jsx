import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as roomApi from '../api/roomApi';
import { CloseIcon } from '../../../components/ui/Icons';

export function EditRoomModal() {
  const {
    city,
    activeModal,
    setActiveModal,
    editTarget,
    setEditTarget,
    refreshAuthenticatedData,
    refreshHomeFeed,
    showToast,
  } = useAppState();

  const [editRoomTitle, setEditRoomTitle] = useState('');
  const [editRoomRent, setEditRoomRent] = useState(0);
  const [editRoomVacancy, setEditRoomVacancy] = useState(1);
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    if (activeModal === 'edit-room' && editTarget?.type === 'room') {
      setEditRoomTitle(editTarget.item.title || '');
      setEditRoomRent(editTarget.item.price || 0);
      setEditRoomVacancy(editTarget.item.vacancy ?? 1);
    }
  }, [activeModal, editTarget]);

  if (activeModal !== 'edit-room' || editTarget?.type !== 'room') return null;
  const room = editTarget.item;

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <div className="w-full max-w-[440px] bg-white rounded-[26px] border border-gray-200 p-6 space-y-4 shadow-2xl">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-gray-900">Edit Room &amp; Vacancy</h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-gray-900 mb-1">Title</label>
          <input
            type="text"
            value={editRoomTitle}
            onChange={(e) => setEditRoomTitle(e.target.value)}
            className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[13px] font-semibold text-gray-900 mb-1">
              Monthly Rent (₹)
            </label>
            <input
              type="number"
              value={editRoomRent}
              onChange={(e) => setEditRoomRent(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-gray-900 mb-1">
              Available Vacancy
            </label>
            <input
              type="number"
              min={0}
              max={room.maxOccupancy || 10}
              value={editRoomVacancy}
              onChange={(e) => setEditRoomVacancy(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px]"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={editSaving}
          onClick={async () => {
            setEditSaving(true);
            try {
              await roomApi.updateRoomListing(room.id, {
                title: editRoomTitle,
                monthlyRent: editRoomRent,
                availableOccupancy: editRoomVacancy,
              });
              setActiveModal(null);
              setEditTarget(null);
              await Promise.allSettled([refreshAuthenticatedData(), refreshHomeFeed(city, 'All')]);
              showToast('Room & vacancy updated');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Update failed');
            } finally {
              setEditSaving(false);
            }
          }}
          className="w-full h-11 rounded-full bg-gray-900 text-white text-[14px] font-semibold"
        >
          {editSaving ? 'Saving…' : 'Save Room Changes'}
        </button>
        <button
          type="button"
          disabled={editSaving}
          onClick={async () => {
            setEditSaving(true);
            try {
              await roomApi.markRoomUnavailable(room.id);
              setActiveModal(null);
              setEditTarget(null);
              await Promise.allSettled([refreshAuthenticatedData(), refreshHomeFeed(city, 'All')]);
              showToast('Room marked Completed (0 Vacancy)');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed');
            } finally {
              setEditSaving(false);
            }
          }}
          className="w-full h-11 rounded-full bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold"
        >
          Mark Room Full / Completed
        </button>
      </div>
    </div>
  );
}
