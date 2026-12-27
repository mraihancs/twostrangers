import { useEffect, useRef } from 'react';
import {
  Loader2,
  MessageSquare,
  Mic,
  MicOff,
  PhoneOff,
  RefreshCw,
  RotateCcw,
  Video,
  VideoOff,
} from 'lucide-react';
import type { VideoCallStatus } from '../hooks/useChatSession';
import type { Translations } from '../lib/i18n';
import type { PeerMediaState } from '../lib/protocol';

interface VideoStageProps {
  t: Translations;
  videoStatus: VideoCallStatus;
  localStream: MediaStream | null;
  remoteStream: MediaStream | null;
  audioEnabled: boolean;
  videoEnabled: boolean;
  peerMedia: PeerMediaState;
  showChatToggle?: boolean;
  chatOpen?: boolean;
  onToggleMic: () => void;
  onToggleCamera: () => void;
  onFlipCamera: () => void;
  onHangup: () => void;
  onRetryMedia: () => void;
  onToggleChat?: () => void;
}

export function VideoStage({
  t,
  videoStatus,
  localStream,
  remoteStream,
  audioEnabled,
  videoEnabled,
  peerMedia,
  showChatToggle = false,
  chatOpen = true,
  onToggleMic,
  onToggleCamera,
  onFlipCamera,
  onHangup,
  onRetryMedia,
  onToggleChat,
}: VideoStageProps) {
  const localVideoRef = useRef<HTMLVideoElement | null>(null);
  const remoteVideoRef = useRef<HTMLVideoElement | null>(null);

  useEffect(() => {
    if (localVideoRef.current) {
      localVideoRef.current.srcObject = localStream;
    }
  }, [localStream]);

  useEffect(() => {
    if (remoteVideoRef.current) {
      remoteVideoRef.current.srcObject = remoteStream;
    }
  }, [remoteStream]);

  const hasRemoteTrack = Boolean(remoteStream && remoteStream.getVideoTracks().length > 0);
  const hasRemoteVideo = hasRemoteTrack && peerMedia.videoEnabled;
  const hasLocalVideo = Boolean(localStream && localStream.getVideoTracks().length > 0 && videoEnabled);

  return (
    <div
      className="relative w-full h-full min-h-[340px] lg:min-h-[540px] rounded-2xl overflow-hidden bg-[#0a1814] border border-[#0f2a22]/15 dark:border-emerald-200/12 flex flex-col justify-between"
      data-testid="video-stage"
    >
      {/* Remote video stream */}
      <video
        ref={remoteVideoRef}
        autoPlay
        playsInline
        className={`absolute inset-0 w-full h-full object-cover transition-opacity duration-300 ${
          hasRemoteVideo ? 'opacity-100' : 'opacity-0'
        }`}
      />

      {/* Remote waiting / camera-off fallback */}
      {!hasRemoteVideo && (
        <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center bg-gradient-to-br from-[#0e261f] via-[#0b1b16] to-[#132a23]">
          {videoStatus === 'media_error' && !hasRemoteTrack ? (
            <div className="max-w-sm">
              <div className="w-12 h-12 rounded-2xl bg-rose-500/15 flex items-center justify-center mx-auto mb-3">
                <VideoOff className="w-6 h-6 text-rose-400" aria-hidden="true" />
              </div>
              <h3 className="text-base font-semibold text-white">
                {t.mediaDeniedTitle}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-emerald-100/75">
                {t.mediaDeniedBody}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-center gap-2">
                <button
                  type="button"
                  onClick={onRetryMedia}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#10966e] hover:bg-[#0c7e5c] text-white text-xs font-semibold cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.retryCamera}</span>
                </button>
                <button
                  type="button"
                  onClick={onHangup}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-white/12 hover:bg-white/20 text-white text-xs font-semibold cursor-pointer"
                >
                  <MessageSquare className="w-3.5 h-3.5" aria-hidden="true" />
                  <span>{t.continueTextOnly}</span>
                </button>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center gap-3">
              <div className="w-14 h-14 rounded-full bg-white/8 flex items-center justify-center">
                {!peerMedia.videoEnabled && remoteStream ? (
                  <VideoOff className="w-6 h-6 text-emerald-200/80" aria-hidden="true" />
                ) : (
                  <Loader2 className="w-6 h-6 text-emerald-400 animate-spin" aria-hidden="true" />
                )}
              </div>
              <p className="text-sm font-medium text-emerald-50/90">
                {!peerMedia.videoEnabled && remoteStream
                  ? t.peerCameraOff
                  : videoStatus === 'connecting'
                    ? t.connectingVideo
                    : t.waitingPeerVideo}
              </p>
            </div>
          )}
        </div>
      )}

      {/* Top measured scrim with live status */}
      <div className="relative z-10 flex items-center justify-between p-3.5 bg-gradient-to-b from-black/65 via-black/25 to-transparent">
        <div className="inline-flex items-center gap-2 text-xs font-medium text-white">
          <span
            className={`w-2 h-2 rounded-full ${
              remoteStream
                ? 'bg-emerald-400'
                : videoStatus === 'media_error'
                  ? 'bg-rose-400'
                  : 'bg-amber-400'
            }`}
            aria-hidden="true"
          />
          <span>
            {remoteStream
              ? t.videoLiveLabel
              : videoStatus === 'media_error'
                ? t.mediaDeniedTitle
                : t.connectingVideo}
          </span>
        </div>
        {!peerMedia.audioEnabled && remoteStream && (
          <div className="inline-flex items-center gap-1 px-2 py-1 rounded-md bg-black/55 text-rose-200 text-[11px] font-medium">
            <MicOff className="w-3 h-3" aria-hidden="true" />
            <span>Muted</span>
          </div>
        )}
      </div>

      {/* Local PiP Preview */}
      <div className="absolute bottom-20 right-3.5 z-10 w-24 h-32 sm:w-32 sm:h-40 rounded-xl overflow-hidden bg-[#132922] border border-white/20 shadow-xl">
        <video
          ref={localVideoRef}
          autoPlay
          playsInline
          muted
          className={`w-full h-full object-cover video-mirror ${
            hasLocalVideo ? 'opacity-100' : 'opacity-0'
          }`}
        />
        {!hasLocalVideo ? (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-emerald-100/80 text-[11px] gap-1.5 p-2 text-center">
            <VideoOff className="w-4 h-4" aria-hidden="true" />
            <span>{t.youLabel}</span>
          </div>
        ) : (
          <span className="absolute bottom-1.5 left-2 text-[10px] font-semibold text-white drop-shadow">
            {t.youLabel}
          </span>
        )}
      </div>

      {/* Bottom video control bar */}
      <div className="relative z-10 p-3.5 bg-gradient-to-t from-black/80 via-black/40 to-transparent flex items-center justify-center gap-2.5">
        <button
          type="button"
          onClick={onToggleMic}
          disabled={!localStream}
          aria-label={audioEnabled ? t.micMute : t.micUnmute}
          title={audioEnabled ? t.micMute : t.micUnmute}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            audioEnabled
              ? 'bg-white/18 hover:bg-white/28 text-white'
              : 'bg-[#d93848] hover:bg-[#be2a39] text-white'
          }`}
        >
          {audioEnabled ? (
            <Mic className="w-4.5 h-4.5" aria-hidden="true" />
          ) : (
            <MicOff className="w-4.5 h-4.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onToggleCamera}
          disabled={!localStream}
          aria-label={videoEnabled ? t.camOff : t.camOn}
          title={videoEnabled ? t.camOff : t.camOn}
          className={`w-11 h-11 rounded-full flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed ${
            videoEnabled
              ? 'bg-white/18 hover:bg-white/28 text-white'
              : 'bg-[#d93848] hover:bg-[#be2a39] text-white'
          }`}
        >
          {videoEnabled ? (
            <Video className="w-4.5 h-4.5" aria-hidden="true" />
          ) : (
            <VideoOff className="w-4.5 h-4.5" aria-hidden="true" />
          )}
        </button>

        <button
          type="button"
          onClick={onFlipCamera}
          disabled={!localStream}
          aria-label={t.flipCamera}
          title={t.flipCamera}
          className="w-11 h-11 rounded-full bg-white/18 hover:bg-white/28 text-white flex items-center justify-center transition-colors cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <RotateCcw className="w-4.5 h-4.5" aria-hidden="true" />
        </button>

        {showChatToggle && onToggleChat && (
          <button
            type="button"
            onClick={onToggleChat}
            aria-label={t.toggleChatPanel}
            className={`lg:hidden h-11 px-4 rounded-full flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer ${
              chatOpen
                ? 'bg-[#10966e] text-white'
                : 'bg-white/18 hover:bg-white/28 text-white'
            }`}
          >
            <MessageSquare className="w-4 h-4" aria-hidden="true" />
            <span>{t.toggleChatPanel}</span>
          </button>
        )}

        <button
          type="button"
          onClick={onHangup}
          aria-label={t.endVideoButton}
          title={t.endVideoButton}
          className="h-11 px-4 rounded-full bg-[#d93848] hover:bg-[#be2a39] text-white flex items-center gap-1.5 text-xs font-semibold transition-colors cursor-pointer"
        >
          <PhoneOff className="w-4 h-4" aria-hidden="true" />
          <span className="hidden sm:inline">{t.endVideoButton}</span>
        </button>
      </div>
    </div>
  );
}
