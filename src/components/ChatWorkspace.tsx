import { useEffect, useRef, useState } from 'react';
import {
  Check,
  Flag,
  Home,
  Send,
  SkipForward,
  SmilePlus,
  Square,
  UserCheck,
  UserPlus,
  Video,
} from 'lucide-react';
import type { SessionPhase, VideoCallStatus } from '../hooks/useChatSession';
import type { Translations } from '../lib/i18n';
import type {
  ChatMessage,
  Language,
  MatchInfo,
  PeerMediaState,
} from '../lib/protocol';
import { ALLOWED_REACTIONS } from '../lib/safety';
import { VideoStage } from './VideoStage';

interface ChatWorkspaceProps {
  t: Translations;
  lang: Language;
  phase: SessionPhase;
  match: MatchInfo;
  messages: ChatMessage[];
  partnerTyping: boolean;
  incomingFriendAlias: string | null;
  friendRequestState: 'none' | 'sent' | 'saved';
  videoStatus: VideoCallStatus;
  incomingVideoRequest: boolean;
  videoRequestSent: boolean;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
  peerMedia: PeerMediaState;
  reportSubmitted: boolean;
  onSendMessage: (text: string) => void;
  onTyping: (isTyping: boolean) => void;
  onReact: (messageId: string, emoji: string) => void;
  onNext: () => void;
  onStop: () => void;
  onRequestVideo: () => void;
  onAcceptVideo: () => void;
  onDeclineVideo: () => void;
  onEndVideo: () => void;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onFlipCamera: () => void;
  onRetryMedia: () => void;
  onSendFriendRequest: (alias: string) => void;
  onAcceptFriend: (alias: string) => void;
  onDeclineFriend: () => void;
  onOpenReport: () => void;
}

function formatTime(ts: number): string {
  return new Date(ts).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export function ChatWorkspace({
  t,
  lang,
  phase,
  match,
  messages,
  partnerTyping,
  incomingFriendAlias,
  friendRequestState,
  videoStatus,
  incomingVideoRequest,
  videoRequestSent,
  localStream,
  remoteStream,
  audioEnabled,
  videoEnabled,
  peerMedia,
  reportSubmitted,
  onSendMessage,
  onTyping,
  onReact,
  onNext,
  onStop,
  onRequestVideo,
  onAcceptVideo,
  onDeclineVideo,
  onEndVideo,
  onToggleMic,
  onToggleCamera,
  onFlipCamera,
  onRetryMedia,
  onSendFriendRequest,
  onAcceptFriend,
  onDeclineFriend,
  onOpenReport,
}: ChatWorkspaceProps) {
  const [draft, setDraft] = useState('');
  const [confirmNext, setConfirmNext] = useState(false);
  const [activeReactId, setActiveReactId] = useState<string | null>(null);
  const [showAliasPrompt, setShowAliasPrompt] = useState(false);
  const [myAlias, setMyAlias] = useState('');
  const [mobileChatOpen, setMobileChatOpen] = useState(true);

  const listEndRef = useRef<HTMLDivElement | null>(null);
  const confirmTimerRef = useRef<number | null>(null);

  const isVideoActive = match.mode === 'video' && phase === 'connected';
  const isEnded = phase === 'partner_left';

  useEffect(() => {
    listEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages.length, partnerTyping]);

  // Keyboard shortcut: Escape twice triggers Next
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && phase === 'connected') {
        if (confirmNext) {
          setConfirmNext(false);
          onNext();
        } else {
          setConfirmNext(true);
          if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
          confirmTimerRef.current = window.setTimeout(() => setConfirmNext(false), 3000);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
    };
  }, [confirmNext, onNext, phase]);

  const handleNextClick = () => {
    if (isEnded || confirmNext) {
      setConfirmNext(false);
      onNext();
      return;
    }
    setConfirmNext(true);
    if (confirmTimerRef.current) window.clearTimeout(confirmTimerRef.current);
    confirmTimerRef.current = window.setTimeout(() => setConfirmNext(false), 3000);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || isEnded) return;
    onSendMessage(draft);
    setDraft('');
  };

  const systemTextFor = (msg: ChatMessage): string => {
    switch (msg.systemKind) {
      case 'connected':
        return t.sysConnected;
      case 'video_started':
        return t.sysVideoStarted;
      case 'video_ended':
        return t.sysVideoEnded;
      case 'friend_saved':
        return t.sysFriendSaved;
      case 'partner_left':
        return t.partnerLeftTitle;
      default:
        return msg.text;
    }
  };

  return (
    <main
      className={`w-full ${
        isVideoActive ? 'max-w-[1280px]' : 'max-w-[820px]'
      } mx-auto px-3 sm:px-6 pb-4 pt-1 flex-1 flex flex-col ${
        lang === 'bn' ? 'font-bangla' : ''
      }`}
    >
      {/* Session Card Shell */}
      <div className="flex-1 flex flex-col bg-white dark:bg-[#111f1b] rounded-[24px] shadow-[0_16px_48px_-24px_rgba(0,106,78,0.18)] dark:shadow-[0_24px_60px_-20px_rgba(0,0,0,0.65)] border border-[#0f2a22]/8 dark:border-emerald-200/10 overflow-hidden min-h-[calc(100vh-100px)] max-h-[calc(100vh-88px)]">
        {/* Workspace Header */}
        <div className="px-4 sm:px-5 py-3 border-b border-[#0f2a22]/8 dark:border-emerald-200/10 flex items-center justify-between gap-3 bg-[#f9fcfa] dark:bg-[#0f1c18]">
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <span
                className={`w-2 h-2 rounded-full shrink-0 ${
                  isEnded ? 'bg-[#d93848]' : 'bg-[#10966e]'
                }`}
                aria-hidden="true"
              />
              <span className="text-sm font-bold text-[#0d261f] dark:text-emerald-50 truncate">
                {isEnded ? t.partnerLeftTitle : t.strangerName}
              </span>
            </div>
            <div className="flex items-center flex-wrap gap-x-1.5 text-[11.5px] text-[#486158] dark:text-[#9ab3a9] mt-0.5">
              <span>{match.partnerRegion === 'bd' ? t.regionTagBd : t.regionTagGlobal}</span>
              {match.isPrivateRoom && (
                <>
                  <span aria-hidden="true">·</span>
                  <span>{t.privateRoomTag}</span>
                </>
              )}
              {match.sharedInterests.length > 0 && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="truncate max-w-[200px]">
                    {t.sharedInterestsLabel}: {match.sharedInterests.join(', ')}
                  </span>
                </>
              )}
            </div>
          </div>

          <div className="flex items-center gap-1 sm:gap-1.5 shrink-0">
            {!isEnded && !isVideoActive && (
              <button
                type="button"
                onClick={onRequestVideo}
                disabled={videoRequestSent}
                aria-label={t.videoCallButton}
                title={t.videoCallButton}
                className="inline-flex items-center justify-center gap-1.5 w-8 h-8 sm:w-auto sm:h-9 sm:px-3 rounded-lg text-xs font-semibold bg-[#f2f8f5] dark:bg-[#162823] text-[#006a4e] dark:text-emerald-300 hover:bg-[#e1f1ea] dark:hover:bg-[#1e3730] transition-colors cursor-pointer disabled:opacity-60 whitespace-nowrap"
              >
                <Video className="w-3.5 h-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.videoCallButton}</span>
              </button>
            )}

            {!isEnded && (
              <button
                type="button"
                onClick={() => {
                  if (friendRequestState === 'none') {
                    setShowAliasPrompt((prev) => !prev);
                  }
                }}
                disabled={friendRequestState !== 'none'}
                aria-label={t.addFriendButton}
                className="inline-flex items-center justify-center gap-1.5 w-8 h-8 md:w-auto sm:h-9 md:px-3 rounded-lg text-xs font-semibold bg-[#f2f8f5] dark:bg-[#162823] text-[#0d261f] dark:text-emerald-100 hover:bg-[#e1f1ea] dark:hover:bg-[#1e3730] transition-colors cursor-pointer disabled:opacity-70 whitespace-nowrap"
                title={t.addFriendButton}
              >
                {friendRequestState === 'saved' ? (
                  <>
                    <UserCheck className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
                    <span className="hidden md:inline">{t.friendSavedLabel}</span>
                  </>
                ) : friendRequestState === 'sent' ? (
                  <>
                    <Check className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
                    <span className="hidden md:inline">{t.friendRequestedLabel}</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-3.5 h-3.5" aria-hidden="true" />
                    <span className="hidden md:inline">{t.addFriendButton}</span>
                  </>
                )}
              </button>
            )}

            {!isEnded && (
              <button
                type="button"
                onClick={onOpenReport}
                aria-label={t.reportButton}
                title={t.reportButton}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-lg flex items-center justify-center text-[#486158] dark:text-[#9ab3a9] hover:text-[#d93848] dark:hover:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
              >
                <Flag className="w-3.5 h-3.5" aria-hidden="true" />
              </button>
            )}

            <button
              type="button"
              onClick={handleNextClick}
              className={`inline-flex items-center gap-1 h-8 sm:h-9 px-2.5 sm:px-3.5 rounded-lg text-xs font-semibold transition-colors cursor-pointer whitespace-nowrap ${
                confirmNext
                  ? 'bg-[#d93848] text-white'
                  : 'bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] dark:hover:bg-[#0c7e5c] text-white'
              }`}
            >
              <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
              <span>{confirmNext ? t.nextConfirmButton : t.nextButton}</span>
            </button>

            <button
              type="button"
              onClick={onStop}
              aria-label={t.stopButton}
              title={t.stopButton}
              className="w-8 h-8 sm:w-auto sm:h-9 sm:px-3 rounded-lg inline-flex items-center justify-center gap-1 text-xs font-semibold text-[#486158] dark:text-[#9ab3a9] hover:text-[#d93848] dark:hover:text-rose-400 bg-[#f2f8f5] dark:bg-[#162823] transition-colors cursor-pointer whitespace-nowrap"
            >
              <Square className="w-3 h-3 fill-current" aria-hidden="true" />
              <span className="hidden sm:inline">{t.stopButton}</span>
            </button>
          </div>
        </div>

        {/* Inline Friend Alias Prompt */}
        {showAliasPrompt && friendRequestState === 'none' && !isEnded && (
          <form
            onSubmit={(e) => {
              e.preventDefault();
              onSendFriendRequest(myAlias.trim() || 'Stranger');
              setShowAliasPrompt(false);
            }}
            className="px-4 sm:px-5 py-2.5 bg-[#f2f8f5] dark:bg-[#162823] border-b border-[#0f2a22]/8 dark:border-emerald-200/10 flex flex-wrap items-center gap-2"
          >
            <label
              htmlFor="my-friend-alias"
              className="text-xs font-semibold text-[#0d261f] dark:text-emerald-50"
            >
              {t.yourAliasLabel}:
            </label>
            <input
              id="my-friend-alias"
              type="text"
              value={myAlias}
              onChange={(e) => setMyAlias(e.target.value)}
              placeholder={t.friendsAliasPlaceholder}
              maxLength={24}
              autoFocus
              className="flex-1 min-w-[140px] max-w-[220px] rounded-lg px-2.5 py-1 text-xs bg-white dark:bg-[#0c1613] text-[#0d261f] dark:text-emerald-50 border border-[#0f2a22]/12 dark:border-emerald-200/15 focus:outline-none focus:ring-2 focus:ring-[#006a4e]/30"
            />
            <button
              type="submit"
              className="px-3 py-1 rounded-lg bg-[#006a4e] text-white text-xs font-semibold cursor-pointer"
            >
              {t.sendButton}
            </button>
            <button
              type="button"
              onClick={() => setShowAliasPrompt(false)}
              className="px-2 py-1 text-xs text-[#486158] dark:text-[#9ab3a9] cursor-pointer"
            >
              {t.cancelSearch}
            </button>
          </form>
        )}

        {/* Incoming Video Upgrade Banner */}
        {incomingVideoRequest && !isEnded && (
          <div className="px-4 sm:px-5 py-3 bg-[#ecfaf4] dark:bg-[#143027] border-b border-[#006a4e]/15 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0d261f] dark:text-emerald-50">
              <Video className="w-4 h-4 text-[#006a4e] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                <strong>{t.incomingVideoTitle}:</strong> {t.incomingVideoBody}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={onAcceptVideo}
                className="px-3.5 py-1.5 rounded-full bg-[#006a4e] hover:bg-[#00563f] text-white text-xs font-semibold cursor-pointer"
              >
                {t.acceptButton}
              </button>
              <button
                type="button"
                onClick={onDeclineVideo}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0c1613] text-[#486158] dark:text-[#9ab3a9] text-xs font-semibold border border-[#0f2a22]/10 cursor-pointer"
              >
                {t.declineButton}
              </button>
            </div>
          </div>
        )}

        {/* Outgoing Video Invite Notice */}
        {videoRequestSent && !isVideoActive && !isEnded && (
          <div className="px-4 sm:px-5 py-2 bg-[#f5f9f7] dark:bg-[#162823] border-b border-[#0f2a22]/8 text-xs text-[#486158] dark:text-[#9ab3a9]">
            {t.videoRequestSent}
          </div>
        )}

        {/* Incoming Friend Request Banner */}
        {incomingFriendAlias && !isEnded && (
          <div className="px-4 sm:px-5 py-3 bg-[#f5f9f7] dark:bg-[#162823] border-b border-[#0f2a22]/10 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm text-[#0d261f] dark:text-emerald-50">
              <UserPlus className="w-4 h-4 text-[#006a4e] dark:text-emerald-400 shrink-0" aria-hidden="true" />
              <span>
                <strong>{incomingFriendAlias}</strong> {t.incomingFriendBody}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => onAcceptFriend(myAlias.trim() || 'Friend')}
                className="px-3.5 py-1.5 rounded-full bg-[#006a4e] hover:bg-[#00563f] text-white text-xs font-semibold cursor-pointer"
              >
                {t.acceptButton}
              </button>
              <button
                type="button"
                onClick={onDeclineFriend}
                className="px-3.5 py-1.5 rounded-full bg-white dark:bg-[#0c1613] text-[#486158] dark:text-[#9ab3a9] text-xs font-semibold border border-[#0f2a22]/10 cursor-pointer"
              >
                {t.declineButton}
              </button>
            </div>
          </div>
        )}

        {/* Main Workspace Body (Single Chat or Split Video + Chat) */}
        <div
          className={`flex-1 min-h-0 flex flex-col ${
            isVideoActive ? 'lg:grid lg:grid-cols-12' : ''
          }`}
        >
          {isVideoActive && (
            <div className="lg:col-span-7 xl:col-span-8 p-3 flex-1 min-h-[280px] lg:min-h-0 flex">
              <VideoStage
                t={t}
                videoStatus={videoStatus}
                localStream={localStream}
                remoteStream={remoteStream}
                audioEnabled={audioEnabled}
                videoEnabled={videoEnabled}
                peerMedia={peerMedia}
                showChatToggle
                chatOpen={mobileChatOpen}
                onToggleMic={onToggleMic}
                onToggleCamera={onToggleCamera}
                onFlipCamera={onFlipCamera}
                onHangup={onEndVideo}
                onRetryMedia={onRetryMedia}
                onToggleChat={() => setMobileChatOpen((prev) => !prev)}
              />
            </div>
          )}

          {/* Chat Column */}
          <div
            className={`flex-1 min-h-0 flex flex-col ${
              isVideoActive
                ? `lg:col-span-5 xl:col-span-4 border-t lg:border-t-0 lg:border-l border-[#0f2a22]/8 dark:border-emerald-200/10 ${
                    mobileChatOpen ? 'flex max-h-[42vh] lg:max-h-none' : 'hidden lg:flex'
                  }`
                : ''
            }`}
          >
            {/* Message Stream */}
            <div
              className="flex-1 overflow-y-auto px-4 sm:px-5 py-4 space-y-3 chat-scroll"
              role="log"
              aria-live="polite"
              data-testid="chat-log"
            >
              {messages.map((msg) => {
                if (msg.sender === 'system') {
                  return (
                    <div key={msg.id} className="text-center py-1.5">
                      <span className="text-xs text-[#486158] dark:text-[#9ab3a9]">
                        {systemTextFor(msg)}
                      </span>
                    </div>
                  );
                }

                const isMe = msg.sender === 'me';
                const reactions = [msg.reactions?.me, msg.reactions?.stranger].filter(
                  (r): r is string => Boolean(r)
                );

                return (
                  <div
                    key={msg.id}
                    className={`group flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                  >
                    <div
                      className={`flex items-end gap-1.5 max-w-[84%] ${
                        isMe ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <div
                        className={`rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed break-words whitespace-pre-wrap ${
                          isMe
                            ? 'bg-[#006a4e] dark:bg-[#10966e] text-white rounded-br-md'
                            : 'bg-[#f2f8f5] dark:bg-[#172b25] text-[#0d261f] dark:text-emerald-50 rounded-bl-md'
                        }`}
                      >
                        {msg.text}
                      </div>

                      {!isEnded && (
                        <div className="relative">
                          <button
                            type="button"
                            onClick={() =>
                              setActiveReactId(activeReactId === msg.id ? null : msg.id)
                            }
                            aria-label="React to message"
                            className="w-7 h-7 rounded-full flex items-center justify-center text-[#486158]/60 dark:text-[#9ab3a9]/60 hover:text-[#006a4e] dark:hover:text-emerald-300 hover:bg-[#f2f8f5] dark:hover:bg-[#162823] opacity-70 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100 transition-opacity cursor-pointer"
                          >
                            <SmilePlus className="w-3.5 h-3.5" aria-hidden="true" />
                          </button>

                          {activeReactId === msg.id && (
                            <div
                              className={`absolute bottom-8 z-20 flex items-center gap-0.5 p-1 rounded-full bg-white dark:bg-[#162823] border border-[#0f2a22]/12 dark:border-emerald-200/15 shadow-lg ${
                                isMe ? 'right-0' : 'left-0'
                              }`}
                            >
                              {ALLOWED_REACTIONS.map((emoji) => (
                                <button
                                  key={emoji}
                                  type="button"
                                  onClick={() => {
                                    onReact(msg.id, emoji);
                                    setActiveReactId(null);
                                  }}
                                  className="w-7 h-7 rounded-full hover:bg-[#f2f8f5] dark:hover:bg-[#1e3730] flex items-center justify-center text-sm cursor-pointer"
                                >
                                  {emoji}
                                </button>
                              ))}
                            </div>
                          )}
                        </div>
                      )}
                    </div>

                    <div
                      className={`mt-1 flex items-center gap-1.5 text-[11px] text-[#486158]/75 dark:text-[#9ab3a9]/70 px-1 ${
                        isMe ? 'flex-row-reverse' : 'flex-row'
                      }`}
                    >
                      <span className="tabular-nums">{formatTime(msg.timestamp)}</span>
                      {reactions.length > 0 && (
                        <span className="text-xs leading-none">{reactions.join(' ')}</span>
                      )}
                    </div>
                  </div>
                );
              })}

              {partnerTyping && !isEnded && (
                <div className="flex items-start">
                  <div className="rounded-2xl rounded-bl-md px-3.5 py-2 bg-[#f2f8f5] dark:bg-[#172b25] text-xs text-[#486158] dark:text-[#9ab3a9]">
                    {t.typingIndicator}
                  </div>
                </div>
              )}

              {isEnded && (
                <div className="mt-4 mx-auto max-w-sm rounded-2xl bg-[#f5f9f7] dark:bg-[#162823] border border-[#0f2a22]/8 dark:border-emerald-200/10 p-5 text-center">
                  <p className="text-sm font-semibold text-[#0d261f] dark:text-emerald-50">
                    {reportSubmitted ? t.reportSuccess : t.partnerLeftTitle}
                  </p>
                  {!reportSubmitted && (
                    <p className="mt-1 text-xs text-[#486158] dark:text-[#9ab3a9]">
                      {t.partnerLeftBody}
                    </p>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                    <button
                      type="button"
                      onClick={onNext}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] text-white text-xs font-semibold cursor-pointer"
                    >
                      <SkipForward className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.findNewStranger}</span>
                    </button>
                    <button
                      type="button"
                      onClick={onStop}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white dark:bg-[#0c1613] text-[#486158] dark:text-[#9ab3a9] border border-[#0f2a22]/10 text-xs font-semibold cursor-pointer"
                    >
                      <Home className="w-3.5 h-3.5" aria-hidden="true" />
                      <span>{t.homeButton}</span>
                    </button>
                  </div>
                </div>
              )}

              <div ref={listEndRef} />
            </div>

            {/* Composer */}
            <form
              onSubmit={handleSubmit}
              className="p-3 border-t border-[#0f2a22]/8 dark:border-emerald-200/10 bg-[#f9fcfa] dark:bg-[#0f1c18] flex items-center gap-2"
            >
              <input
                type="text"
                value={draft}
                disabled={isEnded}
                onChange={(e) => {
                  setDraft(e.target.value);
                  onTyping(e.target.value.trim().length > 0);
                }}
                placeholder={isEnded ? t.partnerLeftTitle : t.messagePlaceholder}
                aria-label={t.messagePlaceholder}
                maxLength={1000}
                className="flex-1 h-11 rounded-full px-4 text-sm bg-white dark:bg-[#162823] text-[#0d261f] dark:text-emerald-50 placeholder:text-[#486158]/60 dark:placeholder:text-[#9ab3a9]/55 border border-[#0f2a22]/10 dark:border-emerald-200/12 focus:outline-none focus:ring-2 focus:ring-[#006a4e]/35 dark:focus:ring-emerald-400/40 disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isEnded || !draft.trim()}
                aria-label={t.sendButton}
                className="h-11 px-4 rounded-full bg-[#006a4e] hover:bg-[#00563f] dark:bg-[#10966e] dark:hover:bg-[#0c7e5c] text-white text-sm font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed shrink-0"
              >
                <Send className="w-4 h-4" aria-hidden="true" />
                <span className="hidden sm:inline">{t.sendButton}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </main>
  );
}
