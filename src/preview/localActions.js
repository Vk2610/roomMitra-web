// Only loaded by the visual-preview dev server. No requests, credentials or persistent writes.
import { member, preferences } from './fixtures';
export const localChanges = new EventTarget();
function change(type, detail) {
  localChanges.dispatchEvent(new CustomEvent(type, { detail }));
}

export const loginUser = async () => ({ user: member });
export const registerAccount = async ({ name, phone, email }) => ({
  user: { ...member, name, phone, email, phoneVerified: false },
});
export const requestPhoneOtp = async () => {};
export const verifyPhoneOtp = async () => {};
export const requestPasswordReset = async () => {};
export const resetPassword = async () => {};
export const updateProfile = async (fields) => ({ ...fields, avatarUrl: fields.profilePictureUrl });
export const deleteMyAccount = async () => {};
export const fetchNotificationPreferences = async () => ({ ...preferences });
export const updateNotificationPreferences = async (next) => Object.assign(preferences, next);
export const markAllNotificationsRead = async () => {};
export const clearRecentSearches = async () => {};
export const fetchMessReviews = async () => ({
  totalCount: 1,
  reviews: [
    { id: 'm1', stars: 5, reviewerName: 'Sakshi', note: 'Fresh chapatis and generous portions.' },
  ],
});
export const enquireMess = async () => {};
export const updateRoomListing = async (id, data) =>
  change('room', {
    id,
    title: data.title,
    price: data.monthlyRent,
    vacancy: data.availableOccupancy,
  });
export const updateRoomOccupancy = async (id, vacancy) => change('room', { id, vacancy });
export const markRoomUnavailable = async (id) => change('room', { id, vacancy: 0 });
export const updateMessListing = async (data) =>
  change('meal', { ...data, tiffinRate: data.monthlyTiffinRate });
export const deleteRoomListing = async (id) => change('room', { id, removed: true });
export const deleteMessListing = async (id) => change('meal', { id, removed: true });
export const uploadElectricityBill = async () => ({
  electricityBillToken: 'sample-only',
  verificationStatus: 'PENDING',
  privacyNote: 'Local preview only',
});
export const uploadProfilePhoto = async (file) => ({ imageUrl: URL.createObjectURL(file) });
export const uploadRoomPhotos = async (files) => ({
  photos: files.map((file) => ({
    mediaId: crypto.randomUUID(),
    imageUrl: URL.createObjectURL(file),
  })),
});
export const uploadMessPhotos = uploadRoomPhotos;
