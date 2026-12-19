import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as authApi from '../api/authApi';
import { CloseIcon } from '../../../components/ui/Icons';

export function DeleteAccountModal() {
  const { user, activeModal, setActiveModal, handleLocalSessionClear, navigateTo, showToast } =
    useAppState();
  const [deletePassword, setDeletePassword] = useState('');
  const [deleteReason, setDeleteReason] = useState('Found a room / flat');
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (activeModal === 'delete-account') {
      setDeletePassword('');
      setDeleteConfirmed(false);
      setDeleteError('');
    }
  }, [activeModal]);

  if (activeModal !== 'delete-account' || !user) return null;

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deleteConfirmed) {
      setDeleteError('Please tick the confirmation checkbox.');
      return;
    }
    if (!deletePassword) {
      setDeleteError('Enter your current password to confirm.');
      return;
    }
    setDeleteError('');
    setDeleteLoading(true);
    try {
      await authApi.deleteMyAccount(deletePassword, deleteReason);
      setActiveModal(null);
      handleLocalSessionClear('ACCOUNT_DELETED', true);
      showToast('Account deleted & all sessions closed');
      navigateTo('auth', { replace: true });
    } catch (err) {
      setDeleteError(err instanceof Error ? err.message : 'Incorrect password.');
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleDeleteAccount}
        className="w-full max-w-[440px] bg-white rounded-[26px] border border-gray-300 p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-gray-900">Delete My Account</h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <p className="text-[13px] text-gray-600 leading-relaxed">
          This permanently anonymizes your profile, hides all posted rooms/messes, cancels active
          visits, and revokes all sessions across devices.
        </p>
        <div className="flex flex-wrap gap-2">
          {['Found a room / flat', 'No longer needed', 'Privacy concerns'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setDeleteReason(r)}
              className={`px-3 py-1.5 rounded-full text-[12px] font-semibold border ${
                deleteReason === r
                  ? 'bg-gray-900 text-white border-gray-900'
                  : 'bg-gray-50 text-gray-700 border-gray-200'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-gray-900 mb-1.5">
            Current Password *
          </label>
          <input
            type="password"
            required
            value={deletePassword}
            onChange={(e) => setDeletePassword(e.target.value)}
            placeholder="Enter current password"
            className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>
        <label className="flex items-start gap-2.5 text-[12.5px] text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={deleteConfirmed}
            onChange={(e) => setDeleteConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-gray-900"
          />
          <span>I understand this action is permanent and cannot be undone.</span>
        </label>
        {deleteError && (
          <p className="text-[13px] font-semibold text-gray-900 bg-gray-100 border border-gray-900 rounded-[12px] p-2.5">
            {deleteError}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="h-11 rounded-full bg-white border border-gray-300 text-gray-900 text-[13.5px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={deleteLoading}
            className="h-11 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold disabled:opacity-60"
          >
            {deleteLoading ? 'Deleting…' : 'Delete My Account'}
          </button>
        </div>
      </form>
    </div>
  );
}
