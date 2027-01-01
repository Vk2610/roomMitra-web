import { BadgeCheck, ChevronRight, LogOut, Minus, Plus, UserRound } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CallContactButton } from '../../components/ui/CallContactButton';
import { useAppState } from '../../store/AppStateContext';
import * as authApi from '../../features/auth/api/authApi';
import * as roomApi from '../../features/rooms/api/roomApi';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { formatINR } from '../../lib/formatters';
import {
  ErrorState,
  RefetchBanner,
  SkeletonCard,
  SkeletonList,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function ProfilePage() {
  const {
    activeLocation,
    city,
    user,
    popularAreas,
    areasLoading,
    areasHasLoaded,
    areasError,
    isAuthLoading,
    authDataLoading,
    authDataHasLoaded,
    visitsError,
    myListingsError,
    refreshPopularAreas,
    openAuth,
    logoutUser,
    myListings,
    myMessListings,
    scheduledVisits,
    profileTab,
    setProfileTab,
    setActiveModal,
    setEditTarget,
    setDeleteTarget,
    setVisitFollowupModal,
    openDetail,
    executeSearch,
    respondToVisit,
    cancelVisitAction,
    refreshAuthenticatedData,
    refreshHomeFeed,
    navigateTo,
    showToast,
  } = useAppState();
  const [avatarFailed, setAvatarFailed] = useState(false);
  const [emailOtpNotice, setEmailOtpNotice] = useState('');
  const [sendingEmailOtp, setSendingEmailOtp] = useState(false);
  const [updatingVacancyId, setUpdatingVacancyId] = useState('');
  useEffect(() => {
    setAvatarFailed(false);
  }, [user?.avatarUrl]);
  const totalPosts = myListings.length + myMessListings.length;
  const isInitialAuthDataLoading = Boolean(
    user && authDataLoading && !authDataHasLoaded
  );
  const isRefetchingAuthData = Boolean(user && authDataLoading && authDataHasLoaded);
  const isAreasInitialLoading = Boolean(
    areasLoading && !areasHasLoaded && popularAreas.length === 0
  );
  if (isAuthLoading && !user) {
    return (
      <div className="workspace">
        <SkeletonPage variant="profile" message="Restoring your session" />
      </div>
    );
  }
  const handleStartEmailVerification = async () => {
    setEmailOtpNotice('');
    setSendingEmailOtp(true);
    try {
      await authApi.requestEmailOtp();
      showToast(`Verification code sent to ${user?.email || 'your email'}.`);
      openAuth('verify-email');
    } catch (err) {
      const msg =
        err instanceof Error
          ? err.message
          : 'Could not send verification code right now.';
      setEmailOtpNotice(msg);
      showToast(msg);
    } finally {
      setSendingEmailOtp(false);
    }
  };
  const handleQuickVacancy = async (room, delta) => {
    if (updatingVacancyId) return;
    const maxOcc = room.maxOccupancy || 10;
    const nextVac = Math.max(0, Math.min(maxOcc, (room.vacancy || 0) + delta));
    if (nextVac === (room.vacancy || 0)) return;
    setUpdatingVacancyId(room.id);
    try {
      await roomApi.updateRoomOccupancy(room.id, nextVac, room.maxOccupancy);
      await Promise.allSettled([
        refreshAuthenticatedData(),
        refreshHomeFeed(activeLocation || city, 'All'),
      ]);
      showToast(nextVac === 0 ? 'Room marked Full (0 vacancy)' : `Vacancy updated to ${nextVac}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update vacancy');
    } finally {
      setUpdatingVacancyId('');
    }
  };
  return (
    <div className="workspace">
      <div className="market-width account-layout">
        <div className="profile-panel">
          {user ? (
            <div className="identity">
              <div className="flex items-center gap-4">
                {user.avatarUrl && !avatarFailed ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    onError={() => setAvatarFailed(true)}
                    className="w-[54px] h-[54px] rounded-lg object-cover border border-[#c6cfcb] shrink-0"
                  />
                ) : (
                  <div className="w-[54px] h-[54px] rounded-lg bg-brand text-white font-bold text-[18px] flex items-center justify-center shrink-0">
                    {user.initials || 'RM'}
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-[21px] font-bold text-[#1c2423] leading-none">
                      {user.name}
                    </h1>
                    {user.emailVerified ? (
                      <span className="px-2.5 py-0.5 rounded-lg bg-[#eff6f3] border border-[#c8dfd4] text-[12px] font-semibold text-[#0f513c] inline-flex items-center gap-1">
                        <BadgeCheck size={16} /> Email Verified
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => openAuth('verify-email')}
                        className="px-2.5 py-0.5 rounded-lg bg-brand text-white text-[12px] font-semibold"
                      >
                        Verify Email
                      </button>
                    )}
                  </div>
                  <p className="text-[14px] text-[#606866] mt-1">
                    {user.phone || user.email}
                    {city ? ` · Discovering in ${city}` : ''}
                  </p>
                  {!user.emailVerified && (
                    <div className="mt-2.5 space-y-2 rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] px-3 py-2.5 text-[12.5px] text-[#525c59]">
                      <p>
                        Verify your email ({user.email}) for account security &amp; recovery.
                      </p>
                      <div className="flex flex-wrap items-center gap-3">
                        <button
                          type="button"
                          onClick={() => openAuth('verify-email')}
                          className="font-semibold text-[#0f513c] underline hover:opacity-80"
                        >
                          Enter OTP
                        </button>
                        <button
                          type="button"
                          disabled={sendingEmailOtp}
                          onClick={handleStartEmailVerification}
                          className="font-semibold text-[#525c59] underline hover:text-[#1c2423] disabled:opacity-50"
                        >
                          {sendingEmailOtp ? 'Sending…' : 'Resend OTP'}
                        </button>
                      </div>
                    </div>
                  )}
                  {emailOtpNotice && (
                    <div
                      role="status"
                      className="mt-2 rounded-lg border border-[#e3e6e5] bg-[#f7f8f8] px-3 py-2 text-[12.5px] text-[#902e23] space-y-1"
                    >
                      <p>{emailOtpNotice}</p>
                      <button
                        type="button"
                        onClick={() => openAuth('verify-email')}
                        className="font-semibold text-[#0f513c] underline"
                      >
                        Already received a code? Enter OTP
                      </button>
                    </div>
                  )}
                </div>
              </div>
              <div className="account-actions">
                {user.emailVerified && (
                  <button
                    type="button"
                    onClick={() => setActiveModal('edit-profile')}
                    className="h-10 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[13px] font-semibold text-gray-800 hover:bg-[#f1f4f3]"
                  >
                    Edit Profile
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => setActiveModal('delete-account')}
                  className="h-10 px-4 rounded-lg bg-white border border-[#c6cfcb] text-[13px] font-semibold text-gray-700 hover:border-brand"
                >
                  Delete Account
                </button>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="h-10 px-4 rounded-lg bg-white border border-[#c6cfcb] text-[13px] font-semibold text-gray-800 hover:border-brand inline-flex items-center gap-1.5 active:scale-95"
                >
                  <LogOut size={16} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-[52px] h-[52px] rounded-lg bg-brand text-white flex items-center justify-center shrink-0">
                  <UserRound size={22} />
                </div>
                <div>
                  <h1 className="text-[19px] font-bold text-[#1c2423] leading-snug">
                    Sign in to your RoomMitra account
                  </h1>
                  <p className="text-[13px] text-[#525c59] mt-0.5">
                    Sync scheduled visits, posted rooms, and owner chats across mobile &amp; web.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuth('signin')}
                  className="h-10 px-5 rounded-lg bg-brand text-white text-[14px] font-semibold hover:bg-brand-hover active:scale-95"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="h-10 px-5 rounded-lg bg-white border border-brand text-[#1c2423] text-[14px] font-semibold hover:bg-[#f1f4f3] active:scale-95"
                >
                  Sign Up
                </button>
              </div>
            </div>
          )}
          {user && user.emailVerified && (
            <div className="line-tabs">
              {[
                ['visits', `Visits (${scheduledVisits.length})`],
                ['listings', `My Posts (${totalPosts})`],
                ['searches', 'Saved Areas'],
              ].map(([k, lbl]) => (
                <button
                  key={k}
                  type="button"
                  onClick={() => setProfileTab(k)}
                  aria-pressed={profileTab === k}
                >
                  {lbl}
                </button>
              ))}
            </div>
          )}
        </div>
        {user && !user.emailVerified && (
          <div className="account-content">
            <div className="empty-copy space-y-3">
              <p className="text-[18px] font-bold text-[#1c2423]">
                Verify your email to unlock your profile
              </p>
              <p className="text-[14px] text-[#606866]">
                We sent a 6-digit verification code to{' '}
                <span className="font-semibold text-[#1c2423]">{user.email}</span>. Verify your
                email to view visits, posted listings, saved areas, and account settings.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-3 pt-1">
                <button
                  type="button"
                  onClick={() => openAuth('verify-email')}
                  className="h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold hover:bg-brand-hover"
                >
                  Enter Verification Code
                </button>
                <button
                  type="button"
                  disabled={sendingEmailOtp}
                  onClick={handleStartEmailVerification}
                  className="h-11 px-5 rounded-lg bg-white border border-[#c6cfcb] text-[14px] font-semibold text-[#1c2423] hover:bg-[#f1f4f3] disabled:opacity-60"
                >
                  {sendingEmailOtp ? 'Sending…' : 'Resend Code'}
                </button>
              </div>
            </div>
          </div>
        )}
        {user && user.emailVerified && (
          <div
            className="account-content"
            aria-busy={isInitialAuthDataLoading || isRefetchingAuthData || undefined}
          >
            <RefetchBanner visible={isRefetchingAuthData} label="Syncing account data…" />
            {profileTab === 'visits' &&
              (isInitialAuthDataLoading && scheduledVisits.length === 0 ? (
                <SkeletonList variant="visit-row" count={3} />
              ) : visitsError && scheduledVisits.length === 0 ? (
                <ErrorState
                  title="Could not load scheduled visits"
                  message={visitsError}
                  onRetry={refreshAuthenticatedData}
                />
              ) : scheduledVisits.length > 0 ? (
                <>
                  {visitsError && (
                    <ErrorState
                      compact
                      title="Could not refresh visits"
                      message={visitsError}
                      onRetry={refreshAuthenticatedData}
                    />
                  )}
                  <div className="visit-list">
                {scheduledVisits.map((v) => {
                  const isLister = user && v.listerUserId === user.id;
                  const isActive = !['CANCELLED', 'COMPLETED'].includes(v.apiStatus);
                  return (
                    <div key={v.id} className="visit-row">
                      <div className="flex items-center justify-between gap-2">
                        <span className="px-3 py-0.5 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] text-[12px] font-semibold text-gray-800">
                          {v.status}
                          {v.outcome && v.outcome !== 'PENDING'
                            ? ` · ${v.outcome === 'JOINED' ? 'Joined' : 'Not Joined'}`
                            : ''}
                        </span>
                        <button
                          type="button"
                          onClick={() => openDetail(v.listingId)}
                          className="text-[13px] font-semibold text-[#525c59] underline hover:text-[#1c2423]"
                        >
                          View
                        </button>
                      </div>
                      <p className="text-[16px] font-bold text-[#1c2423]">{v.title}</p>
                      <p className="text-[13px] text-[#606866]">
                        {v.locality} · {v.date}, {v.time}
                      </p>
                      {['CONFIRMED', 'ACCEPTED', 'COMPLETED'].includes(v.apiStatus) ? (
                        <CallContactButton
                          phone={v.contactPhone}
                          roleLabel={isLister ? 'Call Visitor' : 'Call Owner'}
                          compact
                          className="pt-1"
                        />
                      ) : isActive ? (
                        <p className="text-[12px] text-[#606866]">
                          Phone number unlocks once the visit booking is confirmed.
                        </p>
                      ) : null}
                      {isLister && v.apiStatus === 'PENDING' && (
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => respondToVisit(v.id, 'ACCEPT')}
                            className="h-8 px-3.5 rounded-lg bg-brand text-white text-[12px] font-semibold"
                          >
                            Accept
                          </button>
                          <button
                            type="button"
                            onClick={() => respondToVisit(v.id, 'RESCHEDULE')}
                            className="h-8 px-3.5 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[12px] font-semibold"
                          >
                            Reschedule
                          </button>
                        </div>
                      )}
                      {isLister && (v.apiStatus === 'ACCEPTED' || v.apiStatus === 'CONFIRMED') && (
                        <button
                          type="button"
                          onClick={() =>
                            setVisitFollowupModal({
                              visitId: v.id,
                              listingId: v.listingId,
                              title: `Did ${v.visitorName} join?`,
                              body: `Confirm move-in outcome for "${v.title}".`,
                            })
                          }
                          className="h-8 px-3.5 rounded-lg bg-brand text-white text-[12px] font-semibold"
                        >
                          12h Outcome Check-In
                        </button>
                      )}
                      {isActive && (
                        <button
                          type="button"
                          onClick={() => cancelVisitAction(v.id)}
                          className="text-[12px] font-semibold text-[#606866] underline hover:text-[#1c2423] block"
                        >
                          Cancel Visit
                        </button>
                      )}
                    </div>
                  );
                })}
                  </div>
                </>
              ) : (
              <div className="empty-copy">
                <p className="text-[16px] font-bold text-[#1c2423]">No scheduled visits</p>
                <p className="text-[14px] text-[#606866] mt-1">
                  Book a visit on any room listing to coordinate directly.
                </p>
              </div>
            ))}
          {profileTab === 'listings' &&
            (isInitialAuthDataLoading && totalPosts === 0 ? (
              <div className="property-grid">
                {Array.from({ length: 2 }).map((_, i) => (
                  <SkeletonCard key={i} variant="room-discovery" />
                ))}
              </div>
            ) : myListingsError && totalPosts === 0 ? (
              <ErrorState
                title="Could not load your listings"
                message={myListingsError}
                onRetry={refreshAuthenticatedData}
              />
            ) : totalPosts > 0 ? (
              <div className="space-y-6">
                {myListings.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-[16px] font-bold text-[#1c2423]">
                      My Room Posts ({myListings.length})
                    </h2>
                    <div className="property-grid">
                      {myListings.map((item) => (
                        <div key={item.id} className="space-y-2">
                          <RichHorizontalCard discovery item={item} showFurnishing={true} />
                          <div className="flex flex-wrap items-center justify-between gap-2 pt-3 border-t">
                            <div className="flex items-center gap-1.5">
                              <button
                                type="button"
                                disabled={updatingVacancyId === item.id || (item.vacancy || 0) <= 0}
                                aria-label={`Decrease vacancy for ${item.title}`}
                                onClick={() => handleQuickVacancy(item, -1)}
                                className="w-7 h-7 rounded-lg border border-[#c6cfcb] text-[14px] font-bold text-[#1c2423] disabled:opacity-40"
                              >
                                <Minus size={16} className="mx-auto" />
                              </button>
                              <span className="text-[13px] font-semibold text-[#1c2423] px-1">
                                {item.vacancy} left
                              </span>
                              <button
                                type="button"
                                disabled={
                                  updatingVacancyId === item.id ||
                                  (item.vacancy || 0) >= (item.maxOccupancy || 10)
                                }
                                aria-label={`Increase vacancy for ${item.title}`}
                                onClick={() => handleQuickVacancy(item, 1)}
                                className="w-7 h-7 rounded-lg border border-[#c6cfcb] text-[14px] font-bold text-[#1c2423] disabled:opacity-40"
                              >
                                <Plus size={16} className="mx-auto" />
                              </button>
                            </div>
                            <div className="flex items-center gap-2">
                              <button
                                type="button"
                                onClick={() => {
                                  setEditTarget({ type: 'room', item });
                                  setActiveModal('edit-room');
                                }}
                                className="h-8 px-3 rounded-lg bg-brand text-white text-[12px] font-semibold"
                              >
                                Edit
                              </button>
                              <button
                                type="button"
                                onClick={() => {
                                  setDeleteTarget({ type: 'room', id: item.id, title: item.title });
                                  setActiveModal('confirm-delete');
                                }}
                                className="h-8 px-3 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[12px] font-semibold"
                              >
                                Delete
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
                {myMessListings.length > 0 && (
                  <div className="space-y-3">
                    <h2 className="text-[16px] font-bold text-[#1c2423]">
                      My Mess Posts ({myMessListings.length})
                    </h2>
                    <div className="property-grid">
                      {myMessListings.map((m) => (
                        <div key={m.id} className="py-4 border-t border-[#e3e6e5] space-y-2.5">
                          <div className="flex items-center justify-between gap-2">
                            <span className="px-2.5 py-0.5 rounded-lg bg-brand text-white text-[11px] font-semibold">
                              Mess Owner · {m.diet}
                            </span>
                            <span className="text-[13px] font-bold text-[#1c2423]">
                              {formatINR(m.dailyRate)}/meal
                            </span>
                          </div>
                          <p className="text-[16px] font-bold text-[#1c2423]">{m.name}</p>
                          <p className="text-[13px] text-[#606866]">
                            {m.locality}, {m.city}
                          </p>
                          <div className="flex items-center gap-2 pt-1">
                            <button
                              type="button"
                              onClick={() => {
                                setEditTarget({ type: 'mess', item: m });
                                setActiveModal('edit-mess');
                              }}
                              className="h-8 px-3.5 rounded-lg bg-brand text-white text-[12px] font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget({ type: 'mess', id: m.id, title: m.name });
                                setActiveModal('confirm-delete');
                              }}
                              className="h-8 px-3.5 rounded-lg bg-white border border-[#c6cfcb] text-gray-800 text-[12px] font-semibold"
                            >
                              Delete
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            ) : (
              <div className="empty-copy">
                <p className="text-[16px] font-bold text-[#1c2423]">
                  No rooms or messes listed yet
                </p>
                <p className="text-[14px] text-[#606866] mt-1">
                  Tap “List Room” or “Post Mess” to publish
                  {city ? ` in ${city}` : ' nearby'}.
                </p>
                <div className="mt-4 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    onClick={() => navigateTo('list-room')}
                    className="h-11 px-5 rounded-lg bg-brand text-white text-[14px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus size={16} aria-hidden="true" /> List a Room
                  </button>
                  <button
                    type="button"
                    onClick={() => navigateTo('list-mess')}
                    className="h-11 px-5 rounded-lg bg-white border border-brand text-[#1c2423] text-[14px] font-semibold inline-flex items-center gap-1.5"
                  >
                    <Plus size={16} aria-hidden="true" /> Post Mess
                  </button>
                </div>
              </div>
            ))}
          {profileTab === 'searches' && (
            <div className="directory">
              {isAreasInitialLoading ? (
                <div className="col-span-full">
                  <SkeletonList variant="area-row" count={4} />
                </div>
              ) : areasError && popularAreas.length === 0 ? (
                <div className="col-span-full">
                  <ErrorState
                    compact
                    title="Could not load saved areas"
                    message={areasError}
                    onRetry={() => refreshPopularAreas(activeLocation || city)}
                  />
                </div>
              ) : !popularAreas.length ? (
                <p className="text-sm text-[#606866]">No saved areas yet.</p>
              ) : (
                popularAreas.slice(0, 8).map((a) => (
                  <button
                    key={a.name}
                    type="button"
                    onClick={() => executeSearch(a.name)}
                    className="directory-row"
                  >
                    <div>
                      <p className="text-[15px] font-bold text-[#1c2423]">{a.name}</p>
                      <p className="text-[13px] text-[#606866] mt-0.5">{a.subtitle}</p>
                    </div>
                    <span className="text-gray-400">
                      <ChevronRight size={18} />
                    </span>
                  </button>
                ))
              )}
            </div>
          )}
          </div>
        )}
      </div>
    </div>
  );
}
