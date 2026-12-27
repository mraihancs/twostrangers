/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Moon, Sun, Users } from 'lucide-react';
import { BrandMark } from './components/BrandMark';
import { ChatWorkspace } from './components/ChatWorkspace';
import { FriendsDrawer } from './components/FriendsDrawer';
import { InfoModal, ReportModal } from './components/InfoModals';
import { type InfoModalKey, LandingView } from './components/LandingView';
import { WaitingView } from './components/WaitingView';
import { useChatSession } from './hooks/useChatSession';
import { translations } from './lib/i18n';
import type { ChatMode, Language, RegionPreference } from './lib/protocol';
import { normalizeRoomCode } from './lib/safety';
import {
  loadLanguage,
  loadSavedInterests,
  loadTheme,
  saveInterests,
  saveLanguage,
  saveTheme,
} from './lib/storage';

export default function App() {
  const [theme, setTheme] = useState<'light' | 'dark'>(() => loadTheme());
  const [lang, setLang] = useState<Language>(() => loadLanguage());
  const [savedInterests, setSavedInterests] = useState<string[]>(() => loadSavedInterests());
  const [friendsOpen, setFriendsOpen] = useState(false);
  const [infoModal, setInfoModal] = useState<InfoModalKey | null>(null);
  const [reportOpen, setReportOpen] = useState(false);

  const session = useChatSession();
  const t = translations[lang];

  // Sync Tailwind dark variant class on <html>
  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    document.documentElement.lang = lang;
    saveTheme(theme);
  }, [theme, lang]);

  // Handle ?room=CODE or ?autostart=1 once socket connects
  const [handledDeepLink, setHandledDeepLink] = useState(false);
  useEffect(() => {
    if (handledDeepLink || !session.socketConnected) return;
    const params = new URLSearchParams(window.location.search);
    const roomParam = normalizeRoomCode(params.get('room'));
    const modeParam: ChatMode = params.get('mode') === 'video' ? 'video' : 'text';
    const autostart = params.get('autostart') === '1';

    if (roomParam) {
      session.joinPrivateRoom(roomParam, modeParam, 'worldwide');
      setHandledDeepLink(true);
    } else if (autostart) {
      session.startSearch(modeParam, 'worldwide', savedInterests);
      setHandledDeepLink(true);
    } else {
      setHandledDeepLink(true);
    }
  }, [handledDeepLink, savedInterests, session]);

  const handleToggleLanguage = () => {
    const next: Language = lang === 'en' ? 'bn' : 'en';
    setLang(next);
    saveLanguage(next);
  };

  const handleToggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  const handleChangeInterests = (tags: string[]) => {
    setSavedInterests(tags);
    saveInterests(tags);
  };

  const handleReconnectFriend = (roomCode: string) => {
    session.joinPrivateRoom(roomCode, 'text', 'worldwide');
  };

  const isHome = session.phase === 'idle';

  return (
    <div
      className="min-h-screen flex flex-col"
      data-state={session.phase}
    >
      {/* Top Utility Bar (Clean minimalist capsule matching twostrangersbd.website) */}
      <header
        className={`w-full px-4 sm:px-6 pt-3 pb-2 flex items-center ${
          isHome ? 'justify-end' : 'justify-between max-w-[1280px] mx-auto'
        }`}
      >
        {!isHome && (
          <button
            type="button"
            onClick={session.leaveChat}
            className="inline-flex items-center gap-2 text-sm font-bold text-[#0d261f] dark:text-emerald-50 hover:opacity-80 transition-opacity cursor-pointer whitespace-nowrap shrink-0"
          >
            <BrandMark size="sm" />
            <span>{t.brandName}</span>
          </button>
        )}

        <div className="inline-flex items-center gap-1 bg-white/90 dark:bg-[#111f1b]/90 backdrop-blur-md rounded-full p-1 shadow-xs border border-[#0f2a22]/8 dark:border-emerald-200/12 shrink-0">
          <button
            type="button"
            onClick={handleToggleLanguage}
            className={`px-3 py-1.5 rounded-full text-xs font-semibold text-[#0d261f] dark:text-emerald-50 hover:bg-[#f2f8f5] dark:hover:bg-[#19302a] transition-colors cursor-pointer whitespace-nowrap ${
              lang === 'en' ? 'font-bangla' : ''
            }`}
          >
            {t.langToggleLabel}
          </button>

          <button
            type="button"
            onClick={() => setFriendsOpen(true)}
            aria-label={t.friendsButton}
            title={t.friendsButton}
            className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-full text-xs font-semibold text-[#0d261f] dark:text-emerald-50 hover:bg-[#f2f8f5] dark:hover:bg-[#19302a] transition-colors cursor-pointer whitespace-nowrap"
          >
            <Users className="w-3.5 h-3.5 text-[#006a4e] dark:text-emerald-400" aria-hidden="true" />
            {session.friends.length > 0 && (
              <span className="tabular-nums text-[11px]">{session.friends.length}</span>
            )}
          </button>

          <button
            type="button"
            onClick={handleToggleTheme}
            aria-label={t.themeToggleLabel}
            title={t.themeToggleLabel}
            className="w-8 h-8 rounded-full flex items-center justify-center text-[#0d261f] dark:text-emerald-50 hover:bg-[#f2f8f5] dark:hover:bg-[#19302a] transition-colors cursor-pointer"
          >
            {theme === 'light' ? (
              <Moon className="w-3.5 h-3.5" aria-hidden="true" />
            ) : (
              <Sun className="w-3.5 h-3.5 text-amber-300" aria-hidden="true" />
            )}
          </button>
        </div>
      </header>

      {/* Reconnect Banner (only shown if WebSocket drops) */}
      {!session.socketConnected && session.phase !== 'idle' && (
        <div
          role="status"
          className="mx-auto mb-2 px-4 py-1.5 rounded-full bg-amber-100 dark:bg-amber-950/60 text-amber-900 dark:text-amber-200 text-xs font-medium"
        >
          {t.connectionLost} · {t.reconnecting}
        </div>
      )}

      {/* Active View */}
      {session.phase === 'idle' && (
        <LandingView
          t={t}
          lang={lang}
          onlineCount={session.onlineCount}
          waitingCount={session.waitingCount}
          socketConnected={session.socketConnected}
          defaultMode={session.searchMode}
          defaultRegion={session.searchRegion}
          savedInterests={savedInterests}
          errorMessage={session.errorMessage}
          onChangeInterests={handleChangeInterests}
          onStart={(mode: ChatMode, region: RegionPreference, interests: string[]) =>
            session.startSearch(mode, region, interests)
          }
          onOpenInfo={setInfoModal}
        />
      )}

      {session.phase === 'waiting' && (
        <WaitingView
          t={t}
          lang={lang}
          mode={session.searchMode}
          region={session.searchRegion}
          privateCode={session.privateWaitCode}
          onlineCount={session.onlineCount}
          waitingCount={session.waitingCount}
          onCancel={session.cancelSearch}
          onSwitchToPrivate={(code) =>
            session.joinPrivateRoom(code, session.searchMode, session.searchRegion)
          }
        />
      )}

      {(session.phase === 'connected' || session.phase === 'partner_left') &&
        session.activeMatch && (
          <ChatWorkspace
            t={t}
            lang={lang}
            phase={session.phase}
            match={session.activeMatch}
            messages={session.messages}
            partnerTyping={session.partnerTyping}
            incomingFriendAlias={session.incomingFriendAlias}
            friendRequestState={session.friendRequestState}
            videoStatus={session.videoStatus}
            incomingVideoRequest={session.incomingVideoRequest}
            videoRequestSent={session.videoRequestSent}
            localStream={session.localStream}
            remoteStream={session.remoteStream}
            audioEnabled={session.audioEnabled}
            videoEnabled={session.videoEnabled}
            peerMedia={session.peerMedia}
            reportSubmitted={session.reportSubmitted}
            onSendMessage={session.sendMessage}
            onTyping={session.notifyTyping}
            onReact={session.reactToMessage}
            onNext={session.nextStranger}
            onStop={session.leaveChat}
            onRequestVideo={session.requestVideoUpgrade}
            onAcceptVideo={session.acceptVideoUpgrade}
            onDeclineVideo={session.declineVideoUpgrade}
            onEndVideo={session.endVideoCall}
            onToggleMic={session.toggleMic}
            onToggleCamera={session.toggleCamera}
            onFlipCamera={() => void session.flipCamera()}
            onRetryMedia={session.retryVideoMedia}
            onSendFriendRequest={session.sendFriendRequest}
            onAcceptFriend={session.acceptFriendRequest}
            onDeclineFriend={session.declineFriendRequest}
            onOpenReport={() => setReportOpen(true)}
          />
        )}

      {/* Drawers & Modals */}
      <FriendsDrawer
        open={friendsOpen}
        t={t}
        lang={lang}
        friends={session.friends}
        onClose={() => setFriendsOpen(false)}
        onReconnect={handleReconnectFriend}
        onRemove={session.removeFriend}
        onRename={session.updateFriendAlias}
      />

      <InfoModal
        modalKey={infoModal}
        t={t}
        lang={lang}
        onClose={() => setInfoModal(null)}
      />

      <ReportModal
        open={reportOpen}
        t={t}
        lang={lang}
        onClose={() => setReportOpen(false)}
        onSubmit={session.submitReport}
      />
    </div>
  );
}
