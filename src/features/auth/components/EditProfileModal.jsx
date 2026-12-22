import { X } from 'lucide-react';
import { ModalFrame } from '../../../components/ui/ModalFrame';
import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as authApi from '../api/authApi';
import * as uploads from '../../../lib/uploadClient';

export function EditProfileModal() {
  const { user, activeModal, setActiveModal, updateLocalUser, showToast } = useAppState();
  const [profileName, setProfileName] = useState('');
  const [profilePhotoUrl, setProfilePhotoUrl] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (activeModal === 'edit-profile' && user) {
      setProfileName(user.name || '');
      setProfilePhotoUrl(user.profilePictureUrl || '');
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
      setProfileSaving(false);
    }
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    setProfileSaving(true);
    try {
      const updated = await authApi.updateProfile({
        name: profileName.trim(),
        profilePictureUrl: profilePhotoUrl || null,
      });
      updateLocalUser(updated);
      setActiveModal(null);
      showToast('Profile updated');
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update profile');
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
          <label className="cursor-pointer px-4 py-2 rounded-lg bg-[#f1f4f3] border border-[#c6cfcb] text-[13px] font-semibold text-[#1c2423] hover:border-brand">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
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
