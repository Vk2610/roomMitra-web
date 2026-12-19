import React from 'react';
import { useAppState } from '../../store/AppStateContext';
import * as authApi from '../../features/auth/api/authApi';
import * as roomApi from '../../features/rooms/api/roomApi';
import { RichHorizontalCard } from '../../features/rooms/components/ListingCards';
import { formatINR } from '../../lib/formatters';
import { ChevronRightIcon, LogOutIcon, ShieldIcon, UserIcon } from '../../components/ui/Icons';

export function ProfilePage() {
  const {
    city,
    user,
    popularAreas,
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

  const totalPosts = myListings.length + myMessListings.length;

  const handleQuickVacancy = async (room, delta) => {
    const nextVac = Math.max(0, Math.min(room.maxOccupancy || 10, (room.vacancy || 0) + delta));
    try {
      await roomApi.updateRoomOccupancy(room.id, nextVac, room.maxOccupancy);
      await Promise.allSettled([refreshAuthenticatedData(), refreshHomeFeed(city, 'All')]);
      showToast(nextVac === 0 ? 'Room marked Full (0 vacancy)' : `Vacancy updated to ${nextVac}`);
    } catch (err) {
      showToast(err instanceof Error ? err.message : 'Could not update vacancy');
    }
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100vh-70px)] pb-28 md:pb-12">
      <div className="bg-white border-b border-gray-200 py-5">
        <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 space-y-4">
          {user ? (
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3.5">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt={user.name}
                    className="w-[54px] h-[54px] rounded-full object-cover border border-gray-300 shrink-0"
                  />
                ) : (
                  <div className="w-[54px] h-[54px] rounded-full bg-gray-900 text-white font-bold text-[18px] flex items-center justify-center shrink-0">
                    {user.initials || 'RM'}
                  </div>
                )}
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <h1 className="text-[21px] font-bold text-gray-900 leading-none">
                      {user.name}
                    </h1>
                    {user.phoneVerified ? (
                      <span className="px-2.5 py-0.5 rounded-full bg-gray-100 border border-gray-300 text-[11.5px] font-semibold text-gray-800 inline-flex items-center gap-1">
                        <ShieldIcon size={12} /> Verified Phone
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={async () => {
                          await authApi.requestPhoneOtp(user.phone || undefined).catch(() => {});
                          openAuth('verify-phone');
                        }}
                        className="px-2.5 py-0.5 rounded-full bg-gray-900 text-white text-[11.5px] font-semibold"
                      >
                        Verify Phone Now
                      </button>
                    )}
                  </div>
                  <p className="text-[13.5px] text-gray-500 mt-1">
                    {user.phone || user.email} · Discovering in {city}
                  </p>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setActiveModal('edit-profile')}
                  className="h-10 px-4 rounded-full bg-gray-50 border border-gray-300 text-[13px] font-semibold text-gray-800 hover:bg-gray-100"
                >
                  Edit Profile
                </button>
                <button
                  type="button"
                  onClick={() => setActiveModal('delete-account')}
                  className="h-10 px-4 rounded-full bg-white border border-gray-300 text-[13px] font-semibold text-gray-700 hover:border-gray-900"
                >
                  Delete Account
                </button>
                <button
                  type="button"
                  onClick={logoutUser}
                  className="h-10 px-4 rounded-full bg-white border border-gray-300 text-[13px] font-semibold text-gray-800 hover:border-gray-900 inline-flex items-center gap-1.5 active:scale-95"
                >
                  <LogOutIcon size={15} />
                  <span>Log Out</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="p-4 sm:p-5 rounded-[22px] bg-gray-50 border border-gray-300 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-[52px] h-[52px] rounded-full bg-gray-900 text-white flex items-center justify-center shrink-0">
                  <UserIcon size={22} />
                </div>
                <div>
                  <h1 className="text-[19px] font-bold text-gray-900 leading-snug">
                    Sign in to your RoomMitra account
                  </h1>
                  <p className="text-[13px] text-gray-600 mt-0.5">
                    Sync scheduled visits, posted rooms, and owner chats across mobile &amp; web.
                  </p>
                </div>
              </div>
              <div className="flex flex-wrap items-center gap-2.5 shrink-0">
                <button
                  type="button"
                  onClick={() => openAuth('signin')}
                  className="h-10 px-5 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold hover:bg-gray-800 active:scale-95"
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => openAuth('signup')}
                  className="h-10 px-5 rounded-full bg-white border border-gray-900 text-gray-900 text-[13.5px] font-semibold hover:bg-gray-100 active:scale-95"
                >
                  Sign Up
                </button>
              </div>
            </div>
          )}

          <div className="grid grid-cols-3 gap-2 max-w-[520px]">
            {[
              ['visits', `Visits (${scheduledVisits.length})`],
              ['listings', `My Posts (${totalPosts})`],
              ['searches', 'Saved Areas'],
            ].map(([k, lbl]) => (
              <button
                key={k}
                type="button"
                onClick={() => setProfileTab(k)}
                className={`h-10 px-2.5 rounded-full text-[12.5px] sm:text-[13.5px] font-semibold border truncate ${
                  profileTab === k
                    ? 'bg-gray-900 text-white border-gray-900'
                    : 'bg-white text-gray-700 border-gray-200 hover:border-gray-400'
                }`}
              >
                {lbl}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="w-full px-3.5 sm:px-6 lg:px-8 xl:px-10 pt-6">
        {profileTab === 'visits' && (
          scheduledVisits.length > 0 ? (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {scheduledVisits.map((v) => {
                const isLister = user && v.listerUserId === user.id;
                const isActive = !['CANCELLED', 'COMPLETED'].includes(v.apiStatus);
                return (
                  <div
                    key={v.id}
                    className="p-4 sm:p-5 rounded-[20px] bg-white border border-gray-200 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="px-3 py-0.5 rounded-full bg-gray-100 border border-gray-200 text-[11.5px] font-semibold text-gray-800">
                        {v.status}
                        {v.outcome && v.outcome !== 'PENDING'
                          ? ` · ${v.outcome === 'JOINED' ? 'Joined' : 'Not Joined'}`
                          : ''}
                      </span>
                      <button
                        type="button"
                        onClick={() => openDetail(v.listingId)}
                        className="text-[13px] font-semibold text-gray-600 underline hover:text-gray-900"
                      >
                        View
                      </button>
                    </div>
                    <p className="text-[16px] font-bold text-gray-900">{v.title}</p>
                    <p className="text-[13px] text-gray-500">
                      {v.locality} · {v.date}, {v.time}
                    </p>
                    {isLister && v.apiStatus === 'PENDING' && (
                      <div className="flex items-center gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => respondToVisit(v.id, 'ACCEPT')}
                          className="h-8 px-3.5 rounded-full bg-gray-900 text-white text-[12px] font-semibold"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => respondToVisit(v.id, 'RESCHEDULE')}
                          className="h-8 px-3.5 rounded-full bg-white border border-gray-300 text-gray-800 text-[12px] font-semibold"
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
                        className="h-8 px-3.5 rounded-full bg-gray-900 text-white text-[12px] font-semibold"
                      >
                        12h Outcome Check-In
                      </button>
                    )}
                    {isActive && (
                      <button
                        type="button"
                        onClick={() => cancelVisitAction(v.id)}
                        className="text-[12px] font-semibold text-gray-500 underline hover:text-gray-900 block"
                      >
                        Cancel Visit
                      </button>
                    )}
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-[22px] border border-gray-200 p-8 text-center max-w-md mx-auto">
              <p className="text-[16px] font-bold text-gray-900">No scheduled visits</p>
              <p className="text-[13.5px] text-gray-500 mt-1">
                Book a visit on any room listing to coordinate directly.
              </p>
            </div>
          )
        )}

        {profileTab === 'listings' && (
          totalPosts > 0 ? (
            <div className="space-y-6">
              {myListings.length > 0 && (
                <div className="space-y-3">
                  <h2 className="text-[16px] font-bold text-gray-900">My Room Posts ({myListings.length})</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4 gap-4 sm:gap-5">
                    {myListings.map((item) => (
                      <div key={item.id} className="space-y-2">
                        <RichHorizontalCard item={item} showFurnishing={true} />
                        <div className="p-3 rounded-[16px] bg-white border border-gray-200 flex flex-wrap items-center justify-between gap-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              type="button"
                              onClick={() => handleQuickVacancy(item, -1)}
                              className="w-7 h-7 rounded-full border border-gray-300 text-[14px] font-bold text-gray-900"
                            >
                              −
                            </button>
                            <span className="text-[12.5px] font-semibold text-gray-900 px-1">
                              {item.vacancy} left
                            </span>
                            <button
                              type="button"
                              onClick={() => handleQuickVacancy(item, 1)}
                              className="w-7 h-7 rounded-full border border-gray-300 text-[14px] font-bold text-gray-900"
                            >
                              +
                            </button>
                          </div>
                          <div className="flex items-center gap-2">
                            <button
                              type="button"
                              onClick={() => {
                                setEditTarget({ type: 'room', item });
                                setActiveModal('edit-room');
                              }}
                              className="h-8 px-3 rounded-full bg-gray-900 text-white text-[12px] font-semibold"
                            >
                              Edit
                            </button>
                            <button
                              type="button"
                              onClick={() => {
                                setDeleteTarget({ type: 'room', id: item.id, title: item.title });
                                setActiveModal('confirm-delete');
                              }}
                              className="h-8 px-3 rounded-full bg-white border border-gray-300 text-gray-800 text-[12px] font-semibold"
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
                  <h2 className="text-[16px] font-bold text-gray-900">My Mess Posts ({myMessListings.length})</h2>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    {myMessListings.map((m) => (
                      <div key={m.id} className="p-4 rounded-[20px] bg-white border border-gray-200 space-y-2.5">
                        <div className="flex items-center justify-between gap-2">
                          <span className="px-2.5 py-0.5 rounded-full bg-gray-900 text-white text-[11px] font-semibold">
                            Mess Owner · {m.diet}
                          </span>
                          <span className="text-[13px] font-bold text-gray-900">
                            {formatINR(m.dailyRate)}/meal
                          </span>
                        </div>
                        <p className="text-[16px] font-bold text-gray-900">{m.name}</p>
                        <p className="text-[13px] text-gray-500">{m.locality}, {m.city}</p>
                        <div className="flex items-center gap-2 pt-1">
                          <button
                            type="button"
                            onClick={() => {
                              setEditTarget({ type: 'mess', item: m });
                              setActiveModal('edit-mess');
                            }}
                            className="h-8 px-3.5 rounded-full bg-gray-900 text-white text-[12px] font-semibold"
                          >
                            Edit
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setDeleteTarget({ type: 'mess', id: m.id, title: m.name });
                              setActiveModal('confirm-delete');
                            }}
                            className="h-8 px-3.5 rounded-full bg-white border border-gray-300 text-gray-800 text-[12px] font-semibold"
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
            <div className="bg-white rounded-[22px] border border-gray-200 p-8 text-center max-w-md mx-auto">
              <p className="text-[16px] font-bold text-gray-900">No rooms or messes listed yet</p>
              <p className="text-[13.5px] text-gray-500 mt-1">
                Tap “+ List Room” or “Post Mess” to publish in {city}.
              </p>
              <div className="mt-4 flex items-center justify-center gap-2.5">
                <button
                  type="button"
                  onClick={() => navigateTo('list-room')}
                  className="h-11 px-5 rounded-full bg-gray-900 text-white text-[13.5px] font-semibold"
                >
                  + List a Room
                </button>
                <button
                  type="button"
                  onClick={() => navigateTo('list-mess')}
                  className="h-11 px-5 rounded-full bg-white border border-gray-900 text-gray-900 text-[13.5px] font-semibold"
                >
                  + Post Mess
                </button>
              </div>
            </div>
          )
        )}

        {profileTab === 'searches' && (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
            {popularAreas.slice(0, 8).map((a) => (
              <button
                key={a.name}
                type="button"
                onClick={() => executeSearch(city)}
                className="w-full p-4 rounded-[20px] bg-white border border-gray-200 text-left flex items-center justify-between hover:border-gray-400"
              >
                <div>
                  <p className="text-[15px] font-bold text-gray-900">{a.name}</p>
                  <p className="text-[13px] text-gray-500 mt-0.5">{a.subtitle}</p>
                </div>
                <span className="text-gray-400">
                  <ChevronRightIcon size={18} />
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
