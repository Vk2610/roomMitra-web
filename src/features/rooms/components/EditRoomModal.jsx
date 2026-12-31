import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as roomApi from '../api/roomApi';

export function EditRoomModal() {
  const {
    activeLocation,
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

  const closeEdit = () => {
    setActiveModal(null);
    setEditTarget(null);
  };

  return (
    <ModalFrame
      label="Edit Room"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeEdit();
      }}
      className="z-[70]"
    >
      <div className="dialog-body EditRoomModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-[#1c2423]">Edit Room &amp; Vacancy</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={closeEdit}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">Title</label>
          <input
            type="text"
            maxLength={160}
            value={editRoomTitle}
            onChange={(e) => setEditRoomTitle(e.target.value)}
            className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
              Monthly Rent (₹)
            </label>
            <input
              type="number"
              min={100}
              value={editRoomRent}
              onChange={(e) => setEditRoomRent(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
              Available Vacancy
            </label>
            <input
              type="number"
              min={0}
              max={room.maxOccupancy || 10}
              value={editRoomVacancy}
              onChange={(e) => setEditRoomVacancy(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
            />
          </div>
        </div>
        <button
          type="button"
          disabled={editSaving}
          onClick={async () => {
            const cleanTitle = editRoomTitle.trim();
            const rentNum = Number(editRoomRent);
            const vacNum = Number(editRoomVacancy);
            if (!cleanTitle) {
              showToast('Title cannot be empty');
              return;
            }
            if (!Number.isFinite(rentNum) || rentNum < 100) {
              showToast('Monthly rent must be at least ₹100');
              return;
            }
            if (!Number.isFinite(vacNum) || vacNum < 0 || vacNum > (room.maxOccupancy || 10)) {
              showToast(`Available vacancy must be between 0 and ${room.maxOccupancy || 10}`);
              return;
            }
            setEditSaving(true);
            try {
              await roomApi.updateRoomListing(room.id, {
                title: cleanTitle,
                monthlyRent: Math.round(rentNum),
                availableOccupancy: Math.floor(vacNum),
              });
              closeEdit();
              await Promise.allSettled([
                refreshAuthenticatedData(),
                refreshHomeFeed(activeLocation || city, 'All'),
              ]);
              showToast('Room & vacancy updated');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Update failed');
            } finally {
              setEditSaving(false);
            }
          }}
          className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold"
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
              await Promise.allSettled([
                refreshAuthenticatedData(),
                refreshHomeFeed(activeLocation || city, 'All'),
              ]);
              showToast('Room marked Completed (0 Vacancy)');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Failed');
            } finally {
              setEditSaving(false);
            }
          }}
          className="w-full h-11 rounded-lg bg-white border border-[#c6cfcb] text-[#1c2423] text-[14px] font-semibold"
        >
          Mark Room Full / Completed
        </button>
      </div>
    </ModalFrame>
  );
}
