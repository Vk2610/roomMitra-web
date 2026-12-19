import React, { useEffect, useState } from 'react';
import { useAppState } from '../../../store/AppStateContext';
import * as authApi from '../api/authApi';
import * as uploads from '../../../lib/uploadClient';
import { CloseIcon } from '../../../components/ui/Icons';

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
    <div
      onClick={(e) => {
        if (e.target === e.currentTarget) setActiveModal(null);
      }}
      className="fixed inset-0 z-[70] bg-gray-900/55 flex items-center justify-center p-4"
    >
      <form
        onSubmit={handleSaveProfile}
        className="w-full max-w-[420px] bg-white rounded-[26px] border border-gray-200 p-6 space-y-4 shadow-2xl"
      >
        <div className="flex items-center justify-between">
          <h3 className="text-[19px] font-bold text-gray-900">Edit Profile</h3>
          <button
            type="button"
            onClick={() => setActiveModal(null)}
            className="w-9 h-9 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center"
          >
            <CloseIcon size={16} />
          </button>
        </div>
        <div className="flex items-center gap-3">
          <label className="cursor-pointer px-4 py-2 rounded-full bg-gray-100 border border-gray-300 text-[13px] font-semibold text-gray-900 hover:border-gray-900">
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              onChange={handlePhotoUpload}
              className="hidden"
            />
            Change Avatar
          </label>
          {profilePhotoUrl && <span className="text-[12px] text-gray-600 truncate">Photo ready</span>}
        </div>
        <div>
          <label className="block text-[13px] font-semibold text-gray-900 mb-1.5">Full Name</label>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={profileName}
            onChange={(e) => setProfileName(e.target.value)}
            className="w-full h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] text-gray-900 focus:border-gray-900 focus:outline-none"
          />
        </div>
        <button
          type="submit"
          disabled={profileSaving}
          className="w-full h-11 rounded-full bg-gray-900 text-white text-[14px] font-semibold disabled:opacity-60"
        >
          {profileSaving ? 'Saving…' : 'Save Profile'}
        </button>
      </form>
    </div>
  );
}
