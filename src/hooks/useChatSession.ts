import { useCallback, useEffect, useRef, useState } from 'react';
import type {
  ChatMessage,
  ChatMode,
  ClientEvent,
  FriendRecord,
  MatchInfo,
  PeerMediaState,
  RegionPreference,
  ReportReason,
  ServerEvent,
} from '../lib/protocol';
import { parseInterests, sanitizeAlias, sanitizeMessageText } from '../lib/safety';
import { loadFriends, saveFriends } from '../lib/storage';

export type SessionPhase = 'idle' | 'waiting' | 'connected' | 'partner_left';
export type VideoCallStatus = 'off' | 'requesting' | 'connecting' | 'connected' | 'media_error';

const ICE_SERVERS: RTCIceServer[] = [
  { urls: 'stun:stun.l.google.com:19302' },
  { urls: 'stun:stun1.l.google.com:19302' },
];

export interface UseChatSessionOptions {
  onSystemNotice?: (notice: string) => void;
}

export function useChatSession({ onSystemNotice }: UseChatSessionOptions = {}) {
  const [socketConnected, setSocketConnected] = useState(false);
  const [onlineCount, setOnlineCount] = useState(0);
  const [waitingCount, setWaitingCount] = useState(0);
  const [phase, setPhase] = useState<SessionPhase>('idle');
  const [searchMode, setSearchMode] = useState<ChatMode>('text');
  const [searchRegion, setSearchRegion] = useState<RegionPreference>('worldwide');
  const [privateWaitCode, setPrivateWaitCode] = useState<string | null>(null);
  const [activeMatch, setActiveMatch] = useState<MatchInfo | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [partnerTyping, setPartnerTyping] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  // Friends state
  const [friends, setFriends] = useState<FriendRecord[]>(() => loadFriends());
  const [incomingFriendAlias, setIncomingFriendAlias] = useState<string | null>(null);
  const [friendRequestState, setFriendRequestState] = useState<'none' | 'sent' | 'saved'>('none');

  // Video call state
  const [videoStatus, setVideoStatus] = useState<VideoCallStatus>('off');
  const [incomingVideoRequest, setIncomingVideoRequest] = useState(false);
  const [videoRequestSent, setVideoRequestSent] = useState(false);
  const [localStream, setLocalStream] = useState<MediaStream | null>(null);
  const [remoteStream, setRemoteStream] = useState<MediaStream | null>(null);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [videoEnabled, setVideoEnabled] = useState(true);
  const [facingMode, setFacingMode] = useState<'user' | 'environment'>('user');
  const [peerMedia, setPeerMedia] = useState<PeerMediaState>({
    audioEnabled: true,
    videoEnabled: true,
  });
  const [reportSubmitted, setReportSubmitted] = useState(false);

  const wsRef = useRef<WebSocket | null>(null);
  const reconnectTimerRef = useRef<number | null>(null);
  const mountedRef = useRef(true);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const localStreamRef = useRef<MediaStream | null>(null);
  const pendingCandidatesRef = useRef<RTCIceCandidateInit[]>([]);
  const activeMatchRef = useRef<MatchInfo | null>(null);
  const lastSearchRef = useRef<{
    mode: ChatMode;
    region: RegionPreference;
    interests: string[];
  }>({ mode: 'text', region: 'worldwide', interests: [] });
  const partnerTypingTimerRef = useRef<number | null>(null);
  const localTypingTimerRef = useRef<number | null>(null);
  const pendingFriendAliasRef = useRef<string>('Stranger');
  const onSystemNoticeRef = useRef(onSystemNotice);
  onSystemNoticeRef.current = onSystemNotice;

  useEffect(() => {
    activeMatchRef.current = activeMatch;
  }, [activeMatch]);

  const sendEvent = useCallback((event: ClientEvent): boolean => {
    const ws = wsRef.current;
    if (!ws || ws.readyState !== WebSocket.OPEN) return false;
    ws.send(JSON.stringify(event));
    return true;
  }, []);

  const appendSystemMessage = useCallback((kind: ChatMessage['systemKind'], text = '') => {
    const msg: ChatMessage = {
      id: `sys_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
      sender: 'system',
      text,
      timestamp: Date.now(),
      systemKind: kind,
    };
    setMessages((prev) => [...prev, msg]);
  }, []);

  const cleanupWebRTC = useCallback(() => {
    pendingCandidatesRef.current = [];
    if (pcRef.current) {
      try {
        pcRef.current.onicecandidate = null;
        pcRef.current.ontrack = null;
        pcRef.current.onconnectionstatechange = null;
        pcRef.current.close();
      } catch {
        // ignore close errors
      }
      pcRef.current = null;
    }
    if (localStreamRef.current) {
      for (const track of localStreamRef.current.getTracks()) {
        track.stop();
      }
      localStreamRef.current = null;
    }
    setLocalStream(null);
    setRemoteStream(null);
    setAudioEnabled(true);
    setVideoEnabled(true);
    setPeerMedia({ audioEnabled: true, videoEnabled: true });
    setIncomingVideoRequest(false);
    setVideoRequestSent(false);
    setVideoStatus('off');
  }, []);

  const acquireLocalMedia = useCallback(
    async (mode: 'user' | 'environment'): Promise<MediaStream | null> => {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        return null;
      }
      try {
        const stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: mode, width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: { echoCancellation: true, noiseSuppression: true },
        });
        return stream;
      } catch {
        // Fallback to audio-only if camera fails? No, let UI show clean permission/device fallback
        return null;
      }
    },
    []
  );

  const flushPendingCandidates = useCallback(async (pc: RTCPeerConnection) => {
    const queue = pendingCandidatesRef.current;
    pendingCandidatesRef.current = [];
    for (const candidate of queue) {
      try {
        await pc.addIceCandidate(new RTCIceCandidate(candidate));
      } catch {
        // ignore stale candidate
      }
    }
  }, []);

  const startWebRTC = useCallback(
    async (isInitiator: boolean, requestedFacing: 'user' | 'environment' = 'user') => {
      cleanupWebRTC();
      setVideoStatus('connecting');

      const pc = new RTCPeerConnection({ iceServers: ICE_SERVERS });
      pcRef.current = pc;

      pc.onicecandidate = (evt) => {
        if (evt.candidate) {
          sendEvent({ type: 'rtc:ice-candidate', candidate: evt.candidate.toJSON() });
        }
      };

      pc.ontrack = (evt) => {
        const [stream] = evt.streams;
        if (stream) {
          setRemoteStream(stream);
          const hasUnmutedLive = stream
            .getTracks()
            .some((t) => t.readyState === 'live' && !t.muted);
          if (hasUnmutedLive || localStreamRef.current) {
            setVideoStatus('connected');
          }
        }
      };

      pc.onconnectionstatechange = () => {
        if (pc.connectionState === 'connected') {
          if (localStreamRef.current) {
            setVideoStatus('connected');
          }
        } else if (pc.connectionState === 'failed') {
          setVideoStatus('media_error');
        }
      };

      const stream = await acquireLocalMedia(requestedFacing);
      if (!mountedRef.current || pcRef.current !== pc) {
        if (stream) stream.getTracks().forEach((t) => t.stop());
        return;
      }

      if (stream) {
        localStreamRef.current = stream;
        setLocalStream(stream);
        setAudioEnabled(true);
        setVideoEnabled(true);
        for (const track of stream.getTracks()) {
          pc.addTrack(track, stream);
        }
        sendEvent({
          type: 'rtc:media_state',
          state: { audioEnabled: true, videoEnabled: true },
        });
      } else {
        setVideoStatus('media_error');
        // Still allow receiving remote media if peer has a camera
        try {
          pc.addTransceiver('video', { direction: 'recvonly' });
          pc.addTransceiver('audio', { direction: 'recvonly' });
        } catch {
          // ignore
        }
      }

      if (isInitiator) {
        try {
          const offer = await pc.createOffer();
          await pc.setLocalDescription(offer);
          sendEvent({ type: 'rtc:offer', sdp: offer });
        } catch {
          setVideoStatus('media_error');
        }
      }
    },
    [acquireLocalMedia, cleanupWebRTC, sendEvent]
  );

  const handleServerEvent = useCallback(
    (event: ServerEvent) => {
      switch (event.type) {
        case 'session:init':
        case 'presence:count':
          setOnlineCount(event.onlineCount);
          setWaitingCount(event.waitingCount);
          return;

        case 'match:waiting':
          cleanupWebRTC();
          setPhase('waiting');
          setSearchMode(event.mode);
          setSearchRegion(event.region);
          setPrivateWaitCode(event.privateCode ?? null);
          setActiveMatch(null);
          setMessages([]);
          setPartnerTyping(false);
          setErrorMessage(null);
          setIncomingFriendAlias(null);
          setFriendRequestState('none');
          setReportSubmitted(false);
          return;

        case 'match:found':
          setPhase('connected');
          setPrivateWaitCode(null);
          setActiveMatch(event.match);
          setPartnerTyping(false);
          setErrorMessage(null);
          setIncomingFriendAlias(null);
          setFriendRequestState('none');
          setIncomingVideoRequest(false);
          setVideoRequestSent(false);
          setReportSubmitted(false);
          setMessages([
            {
              id: `sys_conn_${event.match.roomId}`,
              sender: 'system',
              text: '',
              timestamp: Date.now(),
              systemKind: 'connected',
            },
          ]);
          if (event.match.mode === 'video') {
            void startWebRTC(event.match.isInitiator, facingMode);
          } else {
            cleanupWebRTC();
          }
          return;

        case 'match:error':
          setErrorMessage(event.message);
          onSystemNoticeRef.current?.(event.message);
          return;

        case 'chat:ack':
          setMessages((prev) =>
            prev.map((m) => (m.id === event.id ? { ...m, timestamp: event.timestamp } : m))
          );
          return;

        case 'chat:message':
          setPartnerTyping(false);
          setMessages((prev) => {
            if (prev.some((m) => m.id === event.id)) return prev;
            return [
              ...prev,
              {
                id: event.id,
                sender: 'stranger',
                text: event.text,
                timestamp: event.timestamp,
              },
            ];
          });
          return;

        case 'chat:typing':
          setPartnerTyping(event.isTyping);
          if (partnerTypingTimerRef.current) window.clearTimeout(partnerTypingTimerRef.current);
          if (event.isTyping) {
            partnerTypingTimerRef.current = window.setTimeout(() => {
              setPartnerTyping(false);
            }, 4000);
          }
          return;

        case 'chat:react':
          setMessages((prev) =>
            prev.map((m) =>
              m.id === event.messageId
                ? { ...m, reactions: { ...m.reactions, stranger: event.emoji } }
                : m
            )
          );
          return;

        case 'chat:friend_request':
          setIncomingFriendAlias(sanitizeAlias(event.alias));
          return;

        case 'chat:friend_accept': {
          setIncomingFriendAlias(null);
          setFriendRequestState('saved');
          const match = activeMatchRef.current;
          const alias =
            event.alias && event.alias !== 'Friend'
              ? sanitizeAlias(event.alias)
              : pendingFriendAliasRef.current || 'Stranger';
          const regionLabel = match?.partnerRegion === 'bd' ? 'Bangladesh' : 'Worldwide';
          setFriends((prev) => {
            if (prev.some((f) => f.roomCode === event.roomCode)) return prev;
            const next: FriendRecord[] = [
              {
                id: `fr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
                alias,
                regionLabel,
                roomCode: event.roomCode,
                addedAt: Date.now(),
              },
              ...prev,
            ];
            saveFriends(next);
            return next;
          });
          appendSystemMessage('friend_saved');
          return;
        }

        case 'chat:friend_decline':
          setFriendRequestState('none');
          return;

        case 'chat:partner_left':
          cleanupWebRTC();
          setPartnerTyping(false);
          setIncomingFriendAlias(null);
          setPhase('partner_left');
          appendSystemMessage('partner_left');
          return;

        case 'chat:report_confirmed':
          cleanupWebRTC();
          setReportSubmitted(true);
          setPhase('partner_left');
          return;

        case 'rtc:upgrade_request':
          setIncomingVideoRequest(true);
          return;

        case 'rtc:upgrade_accept':
          setIncomingVideoRequest(false);
          setVideoRequestSent(false);
          setActiveMatch((prev) => (prev ? { ...prev, mode: 'video' } : prev));
          appendSystemMessage('video_started');
          void startWebRTC(event.isInitiator, facingMode);
          return;

        case 'rtc:upgrade_decline':
          setVideoRequestSent(false);
          return;

        case 'rtc:offer': {
          void (async () => {
            if (!pcRef.current) {
              await startWebRTC(false, facingMode);
            }
            const pc = pcRef.current;
            if (!pc) return;
            try {
              await pc.setRemoteDescription(new RTCSessionDescription(event.sdp));
              await flushPendingCandidates(pc);
              const answer = await pc.createAnswer();
              await pc.setLocalDescription(answer);
              sendEvent({ type: 'rtc:answer', sdp: answer });
            } catch {
              setVideoStatus('media_error');
            }
          })();
          return;
        }

        case 'rtc:answer': {
          void (async () => {
            const pc = pcRef.current;
            if (!pc) return;
            try {
              await pc.setRemoteDescription(new RTCSessionDescription(event.sdp));
              await flushPendingCandidates(pc);
            } catch {
              setVideoStatus('media_error');
            }
          })();
          return;
        }

        case 'rtc:ice-candidate': {
          const pc = pcRef.current;
          if (!pc || !pc.remoteDescription) {
            pendingCandidatesRef.current.push(event.candidate);
            return;
          }
          void pc.addIceCandidate(new RTCIceCandidate(event.candidate)).catch(() => {
            // ignore stale candidate
          });
          return;
        }

        case 'rtc:hangup':
          cleanupWebRTC();
          setActiveMatch((prev) => (prev ? { ...prev, mode: 'text' } : prev));
          appendSystemMessage('video_ended');
          return;

        case 'rtc:media_state':
          setPeerMedia(event.state);
          return;

        default:
          return;
      }
    },
    [appendSystemMessage, cleanupWebRTC, facingMode, flushPendingCandidates, sendEvent, startWebRTC]
  );

  const handleServerEventRef = useRef(handleServerEvent);
  handleServerEventRef.current = handleServerEvent;

  // Connect WebSocket with auto-reconnect and heartbeat
  useEffect(() => {
    mountedRef.current = true;
    let heartbeatId: number | null = null;

    function connect() {
      if (!mountedRef.current) return;
      const protocol = window.location.protocol === 'https:' ? 'wss:' : 'ws:';
      const url = `${protocol}//${window.location.host}/ws`;
      const ws = new WebSocket(url);
      wsRef.current = ws;

      ws.onopen = () => {
        if (!mountedRef.current) {
          ws.close();
          return;
        }
        setSocketConnected(true);
        if (heartbeatId) window.clearInterval(heartbeatId);
        heartbeatId = window.setInterval(() => {
          if (ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'ping' }));
          }
        }, 20_000);
      };

      ws.onmessage = (evt) => {
        try {
          const parsed = JSON.parse(String(evt.data)) as ServerEvent;
          handleServerEventRef.current(parsed);
        } catch {
          // ignore malformed messages
        }
      };

      ws.onclose = () => {
        setSocketConnected(false);
        if (heartbeatId) window.clearInterval(heartbeatId);
        if (mountedRef.current) {
          reconnectTimerRef.current = window.setTimeout(connect, 1800);
        }
      };

      ws.onerror = () => {
        // close event handles reconnect
      };
    }

    connect();

    return () => {
      mountedRef.current = false;
      if (heartbeatId) window.clearInterval(heartbeatId);
      if (reconnectTimerRef.current) window.clearTimeout(reconnectTimerRef.current);
      if (partnerTypingTimerRef.current) window.clearTimeout(partnerTypingTimerRef.current);
      if (localTypingTimerRef.current) window.clearTimeout(localTypingTimerRef.current);
      cleanupWebRTC();
      wsRef.current?.close();
    };
  }, [cleanupWebRTC]);

  const startSearch = useCallback(
    (mode: ChatMode, region: RegionPreference, interests: string[]) => {
      const normalizedInterests = parseInterests(interests);
      lastSearchRef.current = { mode, region, interests: normalizedInterests };
      setSearchMode(mode);
      setSearchRegion(region);
      setPrivateWaitCode(null);
      setErrorMessage(null);
      setReportSubmitted(false);
      cleanupWebRTC();
      const sent = sendEvent({
        type: 'match:find',
        mode,
        region,
        interests: normalizedInterests,
      });
      if (sent) {
        setPhase('waiting');
      } else {
        setErrorMessage('Still connecting to server. Please try again in a moment.');
      }
    },
    [cleanupWebRTC, sendEvent]
  );

  const joinPrivateRoom = useCallback(
    (roomCode: string, mode: ChatMode = 'text', region: RegionPreference = 'worldwide') => {
      setSearchMode(mode);
      setSearchRegion(region);
      setErrorMessage(null);
      setReportSubmitted(false);
      cleanupWebRTC();
      const sent = sendEvent({
        type: 'match:join_private',
        roomCode,
        mode,
        region,
      });
      if (sent) {
        setPhase('waiting');
        setPrivateWaitCode(roomCode.toUpperCase());
      }
    },
    [cleanupWebRTC, sendEvent]
  );

  const cancelSearch = useCallback(() => {
    sendEvent({ type: 'match:cancel' });
    setPrivateWaitCode(null);
    setPhase('idle');
    setErrorMessage(null);
  }, [sendEvent]);

  const nextStranger = useCallback(() => {
    const { mode, region, interests } = lastSearchRef.current;
    cleanupWebRTC();
    setMessages([]);
    setActiveMatch(null);
    setPartnerTyping(false);
    setIncomingFriendAlias(null);
    setFriendRequestState('none');
    setReportSubmitted(false);
    sendEvent({ type: 'match:find', mode, region, interests });
    setPhase('waiting');
  }, [cleanupWebRTC, sendEvent]);

  const leaveChat = useCallback(() => {
    cleanupWebRTC();
    sendEvent({ type: 'chat:leave' });
    setMessages([]);
    setActiveMatch(null);
    setPartnerTyping(false);
    setIncomingFriendAlias(null);
    setFriendRequestState('none');
    setPrivateWaitCode(null);
    setReportSubmitted(false);
    setPhase('idle');
  }, [cleanupWebRTC, sendEvent]);

  const sendMessage = useCallback(
    (rawText: string) => {
      const text = sanitizeMessageText(rawText);
      if (!text || phase !== 'connected') return false;
      const id = `m_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
      const timestamp = Date.now();
      setMessages((prev) => [...prev, { id, sender: 'me', text, timestamp }]);
      sendEvent({ type: 'chat:message', id, text });
      sendEvent({ type: 'chat:typing', isTyping: false });
      return true;
    },
    [phase, sendEvent]
  );

  const notifyTyping = useCallback(
    (isTyping: boolean) => {
      if (phase !== 'connected') return;
      sendEvent({ type: 'chat:typing', isTyping });
      if (localTypingTimerRef.current) window.clearTimeout(localTypingTimerRef.current);
      if (isTyping) {
        localTypingTimerRef.current = window.setTimeout(() => {
          sendEvent({ type: 'chat:typing', isTyping: false });
        }, 2500);
      }
    },
    [phase, sendEvent]
  );

  const reactToMessage = useCallback(
    (messageId: string, emoji: string) => {
      setMessages((prev) =>
        prev.map((m) =>
          m.id === messageId ? { ...m, reactions: { ...m.reactions, me: emoji } } : m
        )
      );
      sendEvent({ type: 'chat:react', messageId, emoji });
    },
    [sendEvent]
  );

  const sendFriendRequest = useCallback(
    (myAlias: string) => {
      pendingFriendAliasRef.current = sanitizeAlias(myAlias);
      setFriendRequestState('sent');
      sendEvent({ type: 'chat:friend_request', alias: sanitizeAlias(myAlias) });
    },
    [sendEvent]
  );

  const acceptFriendRequest = useCallback(
    (myAlias: string) => {
      if (incomingFriendAlias) {
        pendingFriendAliasRef.current = incomingFriendAlias;
      }
      sendEvent({ type: 'chat:friend_accept', alias: sanitizeAlias(myAlias) });
    },
    [incomingFriendAlias, sendEvent]
  );

  const declineFriendRequest = useCallback(() => {
    setIncomingFriendAlias(null);
    sendEvent({ type: 'chat:friend_decline' });
  }, [sendEvent]);

  const removeFriend = useCallback((id: string) => {
    setFriends((prev) => {
      const next = prev.filter((f) => f.id !== id);
      saveFriends(next);
      return next;
    });
  }, []);

  const updateFriendAlias = useCallback((id: string, alias: string) => {
    const cleaned = sanitizeAlias(alias);
    setFriends((prev) => {
      const next = prev.map((f) => (f.id === id ? { ...f, alias: cleaned } : f));
      saveFriends(next);
      return next;
    });
  }, []);

  const requestVideoUpgrade = useCallback(() => {
    if (activeMatch?.mode === 'video') return;
    setVideoRequestSent(true);
    sendEvent({ type: 'rtc:upgrade_request' });
  }, [activeMatch?.mode, sendEvent]);

  const acceptVideoUpgrade = useCallback(() => {
    setIncomingVideoRequest(false);
    sendEvent({ type: 'rtc:upgrade_accept' });
  }, [sendEvent]);

  const declineVideoUpgrade = useCallback(() => {
    setIncomingVideoRequest(false);
    sendEvent({ type: 'rtc:upgrade_decline' });
  }, [sendEvent]);

  const endVideoCall = useCallback(() => {
    cleanupWebRTC();
    sendEvent({ type: 'rtc:hangup' });
    setActiveMatch((prev) => (prev ? { ...prev, mode: 'text' } : prev));
    appendSystemMessage('video_ended');
  }, [appendSystemMessage, cleanupWebRTC, sendEvent]);

  const toggleMic = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextAudio = !audioEnabled;
    for (const track of stream.getAudioTracks()) {
      track.enabled = nextAudio;
    }
    setAudioEnabled(nextAudio);
    sendEvent({
      type: 'rtc:media_state',
      state: { audioEnabled: nextAudio, videoEnabled },
    });
  }, [audioEnabled, sendEvent, videoEnabled]);

  const toggleCamera = useCallback(() => {
    const stream = localStreamRef.current;
    if (!stream) return;
    const nextVideo = !videoEnabled;
    for (const track of stream.getVideoTracks()) {
      track.enabled = nextVideo;
    }
    setVideoEnabled(nextVideo);
    sendEvent({
      type: 'rtc:media_state',
      state: { audioEnabled, videoEnabled: nextVideo },
    });
  }, [audioEnabled, sendEvent, videoEnabled]);

  const flipCamera = useCallback(async () => {
    const nextFacing = facingMode === 'user' ? 'environment' : 'user';
    setFacingMode(nextFacing);
    if (videoStatus === 'off') return;
    const newStream = await acquireLocalMedia(nextFacing);
    if (!newStream) return;
    const oldStream = localStreamRef.current;
    const pc = pcRef.current;
    const newVideoTrack = newStream.getVideoTracks()[0];
    if (pc && newVideoTrack) {
      const sender = pc.getSenders().find((s) => s.track?.kind === 'video');
      if (sender) await sender.replaceTrack(newVideoTrack);
    }
    if (oldStream) oldStream.getTracks().forEach((t) => t.stop());
    localStreamRef.current = newStream;
    setLocalStream(newStream);
  }, [acquireLocalMedia, facingMode, videoStatus]);

  const retryVideoMedia = useCallback(() => {
    if (!activeMatch) return;
    void startWebRTC(activeMatch.isInitiator, facingMode);
  }, [activeMatch, facingMode, startWebRTC]);

  const submitReport = useCallback(
    (reason: ReportReason, details: string) => {
      sendEvent({ type: 'chat:report', reason, details });
    },
    [sendEvent]
  );

  return {
    socketConnected,
    onlineCount,
    waitingCount,
    phase,
    searchMode,
    searchRegion,
    privateWaitCode,
    activeMatch,
    messages,
    partnerTyping,
    errorMessage,
    setErrorMessage,
    friends,
    incomingFriendAlias,
    friendRequestState,
    videoStatus,
    incomingVideoRequest,
    videoRequestSent,
    localStream,
    remoteStream,
    audioEnabled,
    videoEnabled,
    facingMode,
    peerMedia,
    reportSubmitted,
    startSearch,
    joinPrivateRoom,
    cancelSearch,
    nextStranger,
    leaveChat,
    sendMessage,
    notifyTyping,
    reactToMessage,
    sendFriendRequest,
    acceptFriendRequest,
    declineFriendRequest,
    removeFriend,
    updateFriendAlias,
    requestVideoUpgrade,
    acceptVideoUpgrade,
    declineVideoUpgrade,
    endVideoCall,
    toggleMic,
    toggleCamera,
    flipCamera,
    retryVideoMedia,
    submitReport,
  };
}
