import { Phone, X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as authApi from '../api/authApi';
import * as uploads from '../../../lib/uploadClient';
import { isValidIndianPhone, sanitizeIndianPhone } from '../../../lib/validation';

export function EditProfileModal() {
  const { user, activeModal, setActiveModal, updateLocalUser, showToast } = useAppState();
  const [profileName, setProfileName] = useState('');
  const [profilePhone, setProfilePhone] = useState('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [profileError, setProfileError] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (activeModal === 'edit-profile' && user) {
      setProfileName(user.name || '');
      setProfilePhone(user.phone || '');
      setProfilePhotoUrl(user.profilePictureUrl || '');
      setProfileError('');
    }
  }, [activeModal, user]);

  if (activeModal !== 'edit-profile' || !user) return null;

  const handlePhotoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setProfileSaving(true);
    try {
      const res = await uploads.uploadProfilePhoto(file);
      setProfilePhotoUrl(res.imageUrl);
      showToast('Avatar uploaded — tap Save Profile');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Photo upload failed');
    } finally {
      e.target.value = '';
      setProfileSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileError('');
    const cleanedPhone = sanitizeIndianPhone(profilePhone);
    if (cleanedPhone && !isValidIndianPhone(cleanedPhone)) {
      setProfileError('Enter a valid 10-digit Indian mobile number starting with 6–9.');
      return;
    }

    setProfileSaving(true);
    try {
      const payload = {
        name: profileName.trim(),
        profilePictureUrl: profilePhotoUrl || null,
      };
      if (cleanedPhone) {
        payload.phone = cleanedPhone;
      }
      const updated = await authApi.updateProfile(payload);
      updateLocalUser(updated);
      setActiveModal(null);
      showToast('Profile updated');
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Could not update profile';
      setProfileError(msg);
      showToast(msg);
    } finally {
      setProfileSaving(false);
    }
  };

  return (
    <ModalFrame
      label="Edit Profile"
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="z-[70]"
    >
      <form onSubmit={handleSaveProfile} className="dialog-body EditProfileModal">
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-[#1c2423]">Edit Profile</h3>
          <button
            aria-label="Close"
            type="button"
            onClick={() => setActiveModal(null)}
            className="shrink-0 w-9 h-9 rounded-lg hover:bg-[#f1f4f3] flex items-center justify-center"
          >
            <X size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <label className="relative focus-within:ring-2 focus-within:ring-brand cursor-pointer px-4 py-2 rounded-lg bg-[#f1f4f3] border border-[#c6cfcb] text-[13px] font-semibold text-[#1c2423] hover:border-brand">
            <input
              type="file"
              accept="image/jpeg,image/png"
              onChange={handlePhotoUpload}
              className="sr-only"
            />
            Change Avatar
          </label>
          {profilePhotoUrl && (
            <span className="text-[12px] text-[#525c59] truncate">Photo ready</span>
          )}
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1.5">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] text-[#1c2423] focus:border-brand focus:outline-none"
          />
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-[#1c2423] mb-1.5">
            Mobile Number (+91)
          </label>
          <div className="h-11 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] focus-within:border-brand flex items-center gap-2">
            <Phone size={15} className="text-[#606866] shrink-0" />
            <input
              type="tel"
              value={profilePhone}
              onChange={(e) => setProfilePhone(e.target.value)}
              placeholder="9822011223"
              className="flex-1 bg-transparent text-[14px] text-[#1c2423] placeholder-gray-400 focus:outline-none"
            />
          </div>
          {!user.phone && (
            <p className="text-[12px] text-[#606866] mt-1">
              Required before posting a room or mess listing.
            </p>
          )}
        </div>
        {profileError && (
          <p role="alert" className="form-error">
            {profileError}
          </p>
        )}
        <button
          type="submit"
          disabled={profileSaving}
          className="w-full h-11 rounded-lg bg-brand text-white text-[14px] font-semibold disabled:opacity-60"
        >
          {profileSaving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </ModalFrame>
  );
}
