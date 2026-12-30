import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as messApi from '../api/messApi';

export function EditMessModal() {
  const {
    activeLocation,
    city,
    activeModal,
    setActiveModal,
    editTarget,
    setEditTarget,
    refreshAuthenticatedData,
    refreshMesses,
    showToast,
  } = useAppState();

  const [editMessTimings, setEditMessTimings] = useState('');
  const [editMessDailyRate, setEditMessDailyRate] = useState(0);
  const [editMessTiffinRate, setEditMessTiffinRate] = useState(0);
  const [editMessMenu, setEditMessMenu] = useState('');
  const [editSaving, setEditSaving] = useState(false);

  useEffect(() => {
    if (activeModal === 'edit-mess' && editTarget?.type === 'mess') {
      setEditMessTimings(editTarget.item.timings || '');
      setEditMessDailyRate(editTarget.item.dailyRate || 0);
      setEditMessTiffinRate(editTarget.item.tiffinRate || 0);
      setEditMessMenu(editTarget.item.menuHighlight || '');
    }
  }, [activeModal, editTarget]);

  if (activeModal !== 'edit-mess' || editTarget?.type !== 'mess') return null;
  const mess = editTarget.item;

  return (
    <ModalFrame
      label="Edit Mess"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[70]"
    >
      <div className="dialog-body EditMessModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[18px] font-bold text-[#1c2423]">Edit Mess</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">Timings</label>
          <input
            type="text"
            value={editMessTimings}
            onChange={(e) => setEditMessTimings(e.target.value)}
            className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
          />
        </div>
        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
              Daily Rate (₹)
            </label>
            <input
              type="number"
              value={editMessDailyRate}
              onChange={(e) => setEditMessDailyRate(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
            />
          </div>
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
              Monthly Tiffin (₹)
            </label>
            <input
              type="number"
              value={editMessTiffinRate}
              onChange={(e) => setEditMessTiffinRate(Number(e.target.value))}
              className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
            />
          </div>
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1">
            Menu Highlight
          </label>
          <input
            type="text"
            value={editMessMenu}
            onChange={(e) => setEditMessMenu(e.target.value)}
            className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px]"
          />
        </div>
        <button
          type="button"
          disabled={editSaving}
          onClick={async () => {
            setEditSaving(true);
            try {
              await messApi.updateMessListing({
                id: mess.id,
                timings: editMessTimings,
                dailyRate: editMessDailyRate,
                monthlyTiffinRate: editMessTiffinRate,
                menuHighlight: editMessMenu,
              });
              setActiveModal(null);
              setEditTarget(null);
              await Promise.allSettled([
                refreshAuthenticatedData(),
                refreshMesses(activeLocation || city, '', 'All'),
              ]);
              showToast('Mess details updated');
            } catch (err) {
              showToast(err instanceof Error ? err.message : 'Update failed');
            } finally {
              setEditSaving(false);
            }
          }}
          className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold"
        >
          {editSaving ? 'Saving…' : 'Save Mess Changes'}
        </button>
      </div>
    </ModalFrame>
  );
}
