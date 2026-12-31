import { Check, X } from 'lucide-react';
import { GoogleLogin } from '@react-oauth/google';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import { GOOGLE_CLIENT_ID } from '../../../lib/env';
import * as authApi from '../api/authApi';

export function DeleteAccountModal() {
  const { user, activeModal, setActiveModal, handleLocalSessionClear, navigateTo, showToast } =
    useAppState();
  const [deletePassword, setDeletePassword] = useState('');
  const [googleIdToken, setGoogleIdToken] = useState('');
  const [deleteReason, setDeleteReason] = useState('Found a room / flat');
  const [deleteConfirmed, setDeleteConfirmed] = useState(false);
  const [deleteError, setDeleteError] = useState('');
  const [deleteLoading, setDeleteLoading] = useState(false);

  useEffect(() => {
    if (activeModal === 'delete-account') {
      setDeletePassword('');
      setGoogleIdToken('');
      setDeleteConfirmed(false);
      setDeleteError('');
    }
  }, [activeModal]);

  if (activeModal !== 'delete-account' || !user) return null;

  const isGoogleOnly = user.hasPassword === false;

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    if (!deleteConfirmed) {
      setDeleteError('Please tick the confirmation checkbox.');
      return;
    }
    if (isGoogleOnly) {
      if (!googleIdToken) {
        setDeleteError('Please verify with Google to confirm account deletion.');
        return;
      }
    } else if (!deletePassword) {
      setDeleteError('Enter your current password to confirm.');
      return;
    }
    setDeleteError('');
    setDeleteLoading(true);
    try {
      await authApi.deleteMyAccount(
        isGoogleOnly
          ? { googleIdToken, reason: deleteReason }
          : { password: deletePassword, reason: deleteReason }
      );
      setActiveModal(null);
      handleLocalSessionClear('ACCOUNT_DELETED', true);
      showToast('Account deleted & all sessions closed');
      navigateTo('auth', { replace: true });
    } catch (err) {
      if (isGoogleOnly) {
        setGoogleIdToken('');
      }
      setDeleteError(
        err instanceof Error
          ? err.message
          : isGoogleOnly
            ? 'Google verification failed. Please try again.'
            : 'Incorrect password.'
      );
    } finally {
      setDeleteLoading(false);
    }
  };

  return (
    <ModalFrame
      label="Delete Account"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[70]"
    >
      <form onSubmit={handleDeleteAccount} className="dialog-body DeleteAccountModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-[#1c2423]">Delete My Account</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <p className="text-[13px] text-[#525c59] leading-relaxed">
          This permanently anonymizes your profile, hides all posted rooms/messes, cancels active
          visits, and revokes all sessions across devices.
        </p>
        <div className="flex flex-wrap gap-2">
          {['Found a room / flat', 'No longer needed', 'Privacy concerns'].map((r) => (
            <button
              key={r}
              type="button"
              onClick={() => setDeleteReason(r)}
              className={`px-3 py-1.5 rounded-lg text-[12px] font-semibold border ${
                deleteReason === r
                  ? 'bg-brand text-white border-brand'
                  : 'bg-[#f7f8f8] text-gray-700 border-[#e3e6e5]'
              }`}
            >
              {r}
            </button>
          ))}
        </div>
        {isGoogleOnly ? (
          <div className="space-y-2">
            <label className="block text-[13px] font-semibold text-[#1c2423]">
              Verify with Google *
            </label>
            {googleIdToken ? (
              <div className="flex items-center justify-between rounded-lg border border-[#c8dfd4] bg-[#eff6f3] px-3 py-2 text-[13px] font-semibold text-[#0f513c]">
                <span className="inline-flex items-center gap-1.5">
                  <Check size={16} /> Google identity verified
                </span>
                <button
                  type="button"
                  onClick={() => setGoogleIdToken('')}
                  className="text-[12px] underline"
                >
                  Re-verify
                </button>
              </div>
            ) : GOOGLE_CLIENT_ID ? (
              <div className="flex justify-center">
                <GoogleLogin
                  onSuccess={(res) => {
                    if (res?.credential) {
                      setGoogleIdToken(res.credential);
                      setDeleteError('');
                    } else {
                      setDeleteError('Google did not return an ID token. Please try again.');
                    }
                  }}
                  onError={() =>
                    setDeleteError('Google verification was cancelled or failed. Please try again.')
                  }
                  text="continue_with"
                  shape="rectangular"
                  width="320"
                />
              </div>
            ) : (
              <p className="text-[12.5px] text-[#902e23]">
                Google Sign-In will be available once Google OAuth is configured.
              </p>
            )}
          </div>
        ) : (
          <div>
            <label className="block text-[13px] font-semibold text-[#1c2423] mb-1.5">
              Current Password *
            </label>
            <input
              type="password"
              required
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              placeholder="Enter current password"
              className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] text-[#1c2423] focus:border-brand focus:outline-none"
            />
          </div>
        )}
        <label className="flex items-start gap-2 text-[13px] text-gray-700 cursor-pointer">
          <input
            type="checkbox"
            checked={deleteConfirmed}
            onChange={(e) => setDeleteConfirmed(e.target.checked)}
            className="mt-0.5 w-4 h-4 accent-gray-900"
          />
          <span>I understand this action is permanent and cannot be undone.</span>
        </label>
        {deleteError && (
          <p role="alert" className="form-error">
            {deleteError}
          </p>
        )}
        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="h-11 rounded-lg bg-white border border-[#c6cfcb] text-[#1c2423] text-[14px] font-semibold"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={deleteLoading || (isGoogleOnly && !googleIdToken)}
            className="h-11 rounded-lg bg-brand text-white text-[14px] font-semibold disabled:opacity-60"
          >
            {deleteLoading ? 'Deleting…' : 'Delete My Account'}
          </button>
        </div>
      </form>
    </ModalFrame>
  );
}
