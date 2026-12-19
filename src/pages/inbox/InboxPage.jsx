import React, { useState } from 'react';
import { useAppState } from '../../store/AppStateContext';
import { ArrowLeftIcon, BellIcon, ClockIcon, SendIcon } from '../../components/ui/Icons';

export function InboxPage() {
  const {
    activeScreen,
    city,
    conversations,
    inboxTab,
    setInboxTab,
    activeChatId,
    stompConnected,
    openChat,
    openDetail,
    respondToVisit,
    cancelVisitAction,
    sendChatMessage,
    unreadNotifCount,
    navigateTo,
    navigateBack,
  } = useAppState();

  const [chatInput, setChatInput] = useState('');

  const shown =
    inboxTab === 'visits'
      ? conversations.filter((c) => c.hasVisitRequest)
      : inboxTab === 'chats'
      ? conversations.filter((c) => !c.hasVisitRequest)
      : conversations;

  const activeConv = conversations.find((c) => c.id === activeChatId) || conversations[0];
  const isMobileChatOpen = activeScreen === 'chat';

  const handleSend = (e) => {
    e.preventDefault();
    if (!chatInput.trim() || !activeConv) return;
    sendChatMessage(activeConv.id, chatInput);
    setChatInput('');
  };

  return (
    <div className="bg-gray-50 min-h-[calc(100dvh-120px)] md:min-h-[calc(100vh-70px)] pb-24 md:pb-0">
      <div className="w-full">
        <div className="bg-white overflow-hidden grid grid-cols-1 md:grid-cols-12 min-h-[calc(100dvh-140px)] md:h-[calc(100vh-70px)]">
          {/* Left Pane: Conversation List */}
          <div
            className={`md:col-span-5 md:border-r md:border-gray-200 flex flex-col min-h-0 ${
              isMobileChatOpen ? 'hidden md:flex' : 'flex'
            }`}
          >
            <div className="bg-white border-b border-gray-200 p-4 space-y-3 shrink-0">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h1 className="text-[20px] sm:text-[22px] font-bold text-gray-900 leading-none">
                    Inbox
                  </h1>
                  <p className="text-[13px] text-gray-500 mt-1">
                    Visit requests &amp; chats in {city}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => navigateTo('notifications')}
                  className="h-9 px-3.5 rounded-full bg-gray-50 border border-gray-300 text-[12.5px] font-semibold text-gray-800 inline-flex items-center gap-1.5 hover:bg-gray-100 shrink-0"
                >
                  <BellIcon size={15} /> Alerts ({unreadNotifCount})
                </button>
              </div>

              <div className="flex items-center gap-2 flex-wrap">
                {[
                  ['all', `All (${conversations.length})`],
                  ['visits', `Visit Requests (${conversations.filter((c) => c.hasVisitRequest).length})`],
                  ['chats', 'Chats'],
                ].map(([k, lbl]) => (
                  <button
                    key={k}
                    type="button"
                    onClick={() => setInboxTab(k)}
                    className={`h-9 px-3.5 rounded-full text-[12.5px] font-semibold border ${
                      inboxTab === k
                        ? 'bg-gray-900 text-white border-gray-900'
                        : 'bg-white text-gray-700 border-gray-200'
                    }`}
                  >
                    {lbl}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3.5 space-y-2.5 overflow-y-auto flex-1">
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
                    className={`w-full p-4 rounded-[18px] border flex items-center gap-3.5 text-left active:scale-[0.99] transition-all ${
                      isSelected
                        ? 'bg-gray-50 border-gray-900'
                        : conv.unread > 0
                        ? 'bg-white border-gray-900'
                        : 'bg-white border-gray-200 hover:border-gray-400'
                    }`}
                  >
                    <div
                      className={`w-12 h-12 rounded-full flex items-center justify-center font-bold text-[15px] shrink-0 ${
                        conv.hasVisitRequest
                          ? 'bg-gray-900 text-white'
                          : 'bg-gray-200 text-gray-900'
                      }`}
                    >
                      {conv.hasVisitRequest ? <ClockIcon size={20} /> : conv.ownerName[0]}
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[15px] font-semibold text-gray-900 truncate">
                          {conv.ownerName}
                        </p>
                        <span className="text-[12px] text-gray-500 shrink-0">
                          {last ? last.time : ''}
                        </span>
                      </div>
                      <p className="text-[12.5px] text-gray-500 truncate mt-0.5">
                        {conv.propertyTitle} · {conv.locality}
                      </p>
                      <p className="text-[13px] text-gray-700 truncate mt-0.5">{preview}</p>
                    </div>
                    {conv.unread > 0 && (
                      <span className="min-w-[22px] h-[22px] px-1.5 rounded-full bg-gray-900 text-white text-[11px] font-bold flex items-center justify-center">
                        {conv.unread}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Right Pane: Active Chat Thread */}
          <div
            className={`md:col-span-7 flex flex-col bg-gray-50 min-h-0 ${
              isMobileChatOpen ? 'flex h-[calc(100dvh-130px)] md:h-auto' : 'hidden md:flex'
            }`}
          >
            {activeConv ? (
              <>
                <div className="bg-white border-b border-gray-200 px-4 py-3.5 flex items-center justify-between gap-2 shrink-0">
                  <div className="flex items-center gap-3 min-w-0">
                    <button
                      type="button"
                      onClick={navigateBack}
                      className="md:hidden w-10 h-10 rounded-full bg-gray-100 border border-gray-200 flex items-center justify-center text-gray-900 shrink-0"
                    >
                      <ArrowLeftIcon size={18} />
                    </button>
                    <div className="min-w-0">
                      <p className="text-[15.5px] font-bold text-gray-900 truncate">
                        {activeConv.ownerName}
                      </p>
                      <p className="text-[12.5px] text-gray-500 truncate">
                        {activeConv.propertyTitle} · {activeConv.locality}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 shrink-0">
                    {!stompConnected && (
                      <span className="text-[11px] font-semibold px-2.5 py-1 rounded-full bg-gray-100 text-gray-600">
                        Reconnecting…
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => openDetail(activeConv.listingId)}
                      className="h-9 px-4 rounded-full bg-gray-50 border border-gray-300 text-[12.5px] font-semibold text-gray-800 shrink-0 hover:bg-gray-100"
                    >
                      View
                    </button>
                  </div>
                </div>

                <div className="flex-1 p-4 sm:p-5 space-y-3.5 overflow-y-auto">
                  {activeConv.messages.map((m, idx) => {
                    if (m.visitCard) {
                      const vc = m.visitCard;
                      const isActiveVisit = !['CANCELLED', 'COMPLETED'].includes(vc.apiStatus);
                      const isPendingIncoming = vc.role === 'incoming' && vc.apiStatus === 'PENDING';
                      return (
                        <div
                          key={m.id || idx}
                          className="p-4 rounded-[20px] bg-white border-2 border-gray-900 space-y-2 max-w-[440px]"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-[11px] font-bold uppercase tracking-wider text-gray-500">
                              {vc.role === 'incoming'
                                ? 'Visit Request For Your Listing'
                                : 'Visit Scheduled'}
                            </span>
                            <span
                              className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${
                                vc.apiStatus === 'PENDING'
                                  ? 'bg-gray-100 text-gray-800 border border-gray-300'
                                  : 'bg-gray-900 text-white'
                              }`}
                            >
                              {vc.status}
                            </span>
                          </div>
                          <p className="text-[15px] font-bold text-gray-900">
                            {vc.propertyTitle} · {vc.locality}
                          </p>
                          <p className="text-[13px] text-gray-500">Visitor: {vc.visitorName}</p>
                          <p className="text-[14px] font-semibold text-gray-900 flex items-center gap-1.5 pt-0.5">
                            <ClockIcon size={15} /> {vc.date} · {vc.time}
                          </p>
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
                                className="h-10 rounded-full bg-gray-900 text-white text-[13px] font-semibold hover:bg-gray-800"
                              >
                                Accept Visit
                              </button>
                              <button
                                type="button"
                                onClick={() => respondToVisit(vc.id, 'RESCHEDULE')}
                                className="h-10 rounded-full bg-white border border-gray-900 text-gray-900 text-[13px] font-semibold hover:bg-gray-50"
                              >
                                Reschedule
                              </button>
                            </div>
                          )}
                          {isActiveVisit && (
                            <button
                              type="button"
                              onClick={() => cancelVisitAction(vc.id)}
                              className="text-[12px] font-semibold text-gray-500 underline hover:text-gray-900 pt-1"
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
                          className={`max-w-[85%] sm:max-w-[78%] px-4 py-3 rounded-[18px] text-[14px] leading-relaxed ${
                            isUser
                              ? 'bg-gray-900 text-white rounded-br-[4px]'
                              : 'bg-white text-gray-900 border border-gray-200 rounded-bl-[4px]'
                          }`}
                        >
                          {m.text}
                        </div>
                        <span className="text-[11.5px] text-gray-400 mt-1">
                          {m.time} {isUser ? (m.isRead ? '· ✓✓' : '· ✓') : ''}
                        </span>
                      </div>
                    );
                  })}
                </div>

                <form
                  onSubmit={handleSend}
                  className="px-4 py-3.5 border-t border-gray-200 bg-white flex items-center gap-2.5 shrink-0"
                >
                  <input
                    type="text"
                    value={chatInput}
                    onChange={(e) => setChatInput(e.target.value)}
                    placeholder="Reply in Inbox…"
                    className="flex-1 min-w-0 h-11 px-4 rounded-full bg-gray-50 border border-gray-300 text-[14px] text-gray-900 focus:border-gray-900 focus:outline-none"
                  />
                  <button
                    type="submit"
                    aria-label="Send message"
                    className="w-11 h-11 rounded-full bg-gray-900 text-white flex items-center justify-center shrink-0 hover:bg-gray-800"
                  >
                    <SendIcon size={17} />
                  </button>
                </form>
              </>
            ) : (
              <div className="flex-1 flex items-center justify-center p-6 text-gray-500 text-[14px]">
                Select a conversation to view messages.
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
