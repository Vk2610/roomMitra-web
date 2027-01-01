import { ArrowLeft, Bell, CalendarDays, Check, CheckCheck, Send } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { CallContactButton } from '../../components/ui/CallContactButton';
import { useAppState } from '../../store/AppStateContext';
import {
  ErrorState,
  RefetchBanner,
  SkeletonList,
  SkeletonPage,
} from '../../components/ui/skeleton';
export function InboxPage() {
  const {
    activeScreen,
    city,
    user,
    conversations,
    inboxTab,
    setInboxTab,
    activeChatId,
    stompConnected,
    isAuthLoading,
    authDataLoading,
    authDataHasLoaded,
    inboxError,
    chatMessagesLoadingId,
    chatMessagesError,
    refreshAuthenticatedData,
    openAuth,
    openChat,
    openDetail,
    respondToVisit,
    cancelVisitAction,
    sendChatMessage,
    retryChatMessage,
    unreadNotifCount,
    navigateTo,
    navigateBack,
  } = useAppState();
  const [chatInput, setChatInput] = useState('');
  const isInitialInboxLoading = Boolean(
    isAuthLoading || (user && authDataLoading && !authDataHasLoaded && conversations.length === 0)
  );
  const isRefetchingInbox = Boolean(user && authDataLoading && authDataHasLoaded);
  const shown =
    inboxTab === 'visits'
      ? conversations.filter((c) => c.hasVisitRequest)
      : inboxTab === 'chats'
        ? conversations.filter((c) => !c.hasVisitRequest)
        : conversations;
  const activeConv =
    shown.find((c) => c.id === activeChatId) ||
    (activeChatId ? conversations.find((c) => c.id === activeChatId) : null) ||
    shown[0] ||
    null;

  useEffect(() => {
    if (
      user &&
      activeScreen === 'messages' &&
      activeConv &&
      (!activeConv.messages || activeConv.messages.length === 0) &&
      chatMessagesLoadingId !== activeConv.id
    ) {
      openChat(activeConv.id, { stayOnMessages: true });
    }
  }, [activeConv?.id, activeScreen, chatMessagesLoadingId, openChat, user]); // eslint-disable-line react-hooks/exhaustive-deps

  const isMobileChatOpen = activeScreen === 'chat';
  const isActiveThreadLoading = Boolean(
    activeConv && chatMessagesLoadingId === activeConv.id && (!activeConv.messages || activeConv.messages.length === 0)
  );
  const handleSend = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeConv) return;
    sendChatMessage(activeConv.id, chatInput);
    setChatInput('');
  };
  if (isInitialInboxLoading) {
    return (
      <div className="workspace mailbox">
        <div className="market-width">
          <SkeletonPage variant="inbox" message="Loading inbox conversations" />
        </div>
      </div>
    );
  }
  if (!user || !user.emailVerified) {
    const unverified = Boolean(user && !user.emailVerified);
    return (
      <div className="workspace mailbox">
        <div className="market-width">
          <div className="empty-copy">
            <p className="text-[17px] font-bold text-[#1c2423]">
              {unverified ? 'Verify your email to access your Inbox' : 'Sign in to access your Inbox'}
            </p>
            <p className="text-[14px] text-[#606866] mt-1">
              {unverified
                ? `Enter the 6-digit verification code sent to ${user.email} to message owners and tenants.`
                : 'Coordinate visit bookings and chat directly with room owners and tenants.'}
            </p>
            <button
              type="button"
              onClick={() => openAuth(unverified ? 'verify-email' : 'signin')}
              className="mt-4 h-11 px-6 rounded-lg bg-brand text-white text-[14px] font-semibold"
            >
              {unverified ? 'Verify Email' : 'Sign In'}
            </button>
          </div>
        </div>
      </div>
    );
  }
  return (
    <div className="workspace mailbox">
      <div className="market-width">
        <div className="mail-layout">
          {/* Left Pane: Conversation List */}
          <div
            className={`mail-list flex-col min-h-0 ${isMobileChatOpen ? 'hidden md:flex' : 'flex'}`}
          >
            <div className="mail-heading">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="text-[20px] sm:text-[22px] font-bold text-[#1c2423] leading-none">
                    Inbox
                  </h1>
                  <p className="text-[13px] text-[#606866] mt-1">
                    {city ? `Visit requests & chats in ${city}` : 'Visit requests & chats'}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('notifications')}
                  className="h-9 px-3.5 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[13px] font-semibold text-gray-800 inline-flex items-center gap-1.5 hover:bg-[#f1f4f3] shrink-0"
                >
                  <Bell size={16} /> Alerts ({unreadNotifCount})
                </button>
              </div>
              <div className="line-tabs">
                {[
                  ['all', `All (${conversations.length})`],
                  [
                    'visits',
                    `Visit Requests (${conversations.filter((c) => c.hasVisitRequest).length})`,
                  ],
                  ['chats', 'Chats'],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setInboxTab(k)}
                    aria-pressed={inboxTab === k}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>
            <div className="conversation-list" aria-busy={isRefetchingInbox || undefined}>
              {isRefetchingInbox && (
                <div className="px-3 pt-2">
                  <RefetchBanner visible label="Syncing inbox…" />
                </div>
              )}
              {inboxError && conversations.length === 0 ? (
                <div className="p-3">
                  <ErrorState
                    compact
                    title="Could not load inbox"
                    message={inboxError}
                    onRetry={refreshAuthenticatedData}
                  />
                </div>
              ) : (
                <>
                  {shown.map((conv) => {
                const last = conv.messages && conv.messages[conv.messages.length - 1];
                const preview =
                  last && last.visitCard
                    ? `Visit ${last.visitCard.status}: ${last.visitCard.date}, ${last.visitCard.time}`
                    : last
                      ? last.text
                      : conv.lastMessagePreview || '';
                const isSelected = activeConv && activeConv.id === conv.id;
                return (
                  <button
                    key={conv.id}
                    type="button"
                    onClick={() => openChat(conv.id)}
                    aria-pressed={isSelected}
                    data-unread={conv.unread > 0}
                  >
                    <div
                      className={`w-12 h-12 rounded-lg flex items-center justify-center font-bold text-[15px] shrink-0 ${
                        conv.hasVisitRequest ? 'bg-brand text-white' : 'bg-gray-200 text-[#1c2423]'
                      }`}
                    >
                      {conv.hasVisitRequest ? <CalendarDays size={20} /> : conv.ownerName[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[15px] font-semibold text-[#1c2423] truncate">
                          {conv.ownerName}
                        </p>
                        <span className="text-[12px] text-[#606866] shrink-0">
                          {last ? last.time : ''}
                        </span>
                      </div>
                      <p className="text-[13px] text-[#606866] truncate mt-0.5">
                        {conv.propertyTitle} · {conv.locality}
                      </p>
                      <p className="text-[13px] text-gray-700 truncate mt-0.5">{preview}</p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-lg bg-brand text-white text-[11px] font-bold flex items-center justify-center">
                        {conv.unread}
                      </span>
                    )}
                  </button>
                );
              })}
              {!shown.length && (
                <p className="py-8 px-3 text-sm text-[#606866]">No conversations here yet.</p>
              )}
                </>
              )}
            </div>
          </div>
          {/* Right Pane: Active Chat Thread */}
          <div
            className={`thread flex flex-col  min-h-0 ${
              isMobileChatOpen ? 'flex' : 'hidden md:flex'
            }`}
          >
            {activeConv ? (
              <>
                <div className="thread-heading">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={navigateBack}
                      aria-label="Back to inbox"
                      className="md:hidden w-10 h-10 rounded-lg bg-[#f1f4f3] border border-[#e3e6e5] flex items-center justify-center text-[#1c2423] shrink-0"
                    >
                      <ArrowLeft size={18} />
                    </button>
                    <div className="min-w-0">
                      <p className="text-[16px] font-bold text-[#1c2423] truncate">
                        {activeConv.ownerName}
                      </p>
                      <p className="text-[13px] text-[#606866] truncate">
                        {activeConv.propertyTitle} · {activeConv.locality}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!stompConnected && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-lg bg-[#f1f4f3] text-[#525c59]">
                        Reconnecting…
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openDetail(activeConv.listingId)}
                      className="h-9 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[13px] font-semibold text-gray-800 shrink-0 hover:bg-[#f1f4f3]"
                    >
                      View
                    </button>
                  </div>
                </div>
                <div className="messages" aria-busy={isActiveThreadLoading || undefined}>
                  {isActiveThreadLoading ? (
                    <SkeletonList variant="message-thread" count={5} />
                  ) : chatMessagesError && (!activeConv.messages || activeConv.messages.length === 0) ? (
                    <ErrorState
                      compact
                      title="Could not load messages"
                      message={chatMessagesError}
                      onRetry={() => openChat(activeConv.id)}
                    />
                  ) : (
                    (activeConv.messages || []).map((m, idx) => {
                    if (m.visitCard) {
                      const vc = m.visitCard;
                      const isActiveVisit = !['CANCELLED', 'COMPLETED'].includes(vc.apiStatus);
                      const isPendingIncoming =
                        vc.role === 'incoming' && vc.apiStatus === 'PENDING';
                      return (
                        <div key={m.id || idx} className="visit-request">
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-[#606866]">
                              {vc.role === 'incoming'
                                ? 'Visit Request For Your Listing'
                                : 'Visit Scheduled'}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-lg text-[11px] font-semibold shrink-0 ${
                                vc.apiStatus === 'PENDING'
                                  ? 'bg-[#f1f4f3] text-gray-800 border border-[#c6cfcb]'
                                  : 'bg-brand text-white'
                              }`}
                            >
                              {vc.status}
                            </span>
                          </div>
                          <p className="text-[15px] font-bold text-[#1c2423]">
                            {vc.propertyTitle} · {vc.locality}
                          </p>
                          <p className="text-[13px] text-[#606866]">Visitor: {vc.visitorName}</p>
                          <p className="text-[14px] font-semibold text-[#1c2423] flex items-center gap-1.5 pt-0.5">
                            <CalendarDays size={15} /> {vc.date} · {vc.time}
                          </p>
                          {['CONFIRMED', 'ACCEPTED', 'COMPLETED'].includes(vc.apiStatus) ? (
                            <CallContactButton
                              phone={vc.contactPhone}
                              roleLabel={vc.role === 'incoming' ? 'Call Visitor' : 'Call Owner'}
                              compact
                              className="pt-1"
                            />
                          ) : isActiveVisit ? (
                            <p className="text-[12px] text-[#606866]">
                              Phone number unlocks once the visit booking is confirmed.
                            </p>
                          ) : null}
                          {vc.outcome && vc.outcome !== 'PENDING' && (
                            <p className="text-[12px] font-semibold text-gray-700">
                              Outcome: {vc.outcome === 'JOINED' ? 'Joined' : 'Did not join'}
                            </p>
                          )}
                          {isPendingIncoming && (
                            <div className="grid grid-cols-2 gap-2 pt-2">
                              <button
                                type="button"
                                onClick={() => respondToVisit(vc.id, 'ACCEPT')}
                                className="h-10 rounded-lg bg-brand text-white text-[13px] font-semibold hover:bg-brand-hover"
                              >
                                Accept Visit
                              </button>
                              <button
                                type="button"
                                onClick={() => respondToVisit(vc.id, 'RESCHEDULE')}
                                className="h-10 rounded-lg bg-white border border-brand text-[#1c2423] text-[13px] font-semibold hover:bg-[#f7f8f8]"
                              >
                                Reschedule
                              </button>
                            </div>
                          )}
                          {isActiveVisit && (
                            <button
                              type="button"
                              onClick={() => cancelVisitAction(vc.id)}
                              className="text-[12px] font-semibold text-[#606866] underline hover:text-[#1c2423] pt-1"
                            >
                              Cancel Visit
                            </button>
                          )}
                        </div>
                      );
                    }
                    const isUser = m.sender === 'user';
                    return (
                      <div
                        key={m.id || idx}
                        className={`flex flex-col ${isUser ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-[85%] sm:max-w-[78%] px-4 py-3 rounded-lg text-[14px] leading-relaxed ${
                            isUser
                              ? 'bg-brand text-white rounded-br-[4px]'
                              : 'bg-white text-[#1c2423] border border-[#e3e6e5] rounded-bl-[4px]'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[12px] text-gray-400 mt-1 inline-flex items-center gap-1.5">
                          <span>
                            {m.time}{' '}
                            {isUser && m.deliveryStatus !== 'failed'
                              ? m.isRead
                                ? <>· <CheckCheck size={16} aria-label="Read" /></>
                                : <>· <Check size={16} aria-label="Sent" /></>
                              : ''}
                          </span>
                          {isUser && m.deliveryStatus === 'failed' && retryChatMessage && (
                            <button
                              type="button"
                              onClick={() => retryChatMessage(activeConv.id, m)}
                              className="text-[12px] font-semibold text-[#902e23] underline"
                            >
                              Retry
                            </button>
                          )}
                        </span>
                      </div>
                    );
                  })
                  )}
                </div>
                <form onSubmit={handleSend} className="composer">
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Reply in Inbox…"
                    className="flex-1 min-w-0 h-11 px-4 rounded-lg bg-[#f7f8f8] border border-[#c6cfcb] text-[14px] text-[#1c2423] focus:border-brand focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-11 h-11 rounded-lg bg-brand text-white flex items-center justify-center shrink-0 hover:bg-brand-hover"
                  >
                    <Send size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-[#606866] text-[14px]">
                Select a conversation to view messages.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
