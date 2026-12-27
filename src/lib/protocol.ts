export type ChatMode = 'text' | 'video';
export type RegionPreference = 'worldwide' | 'bd';
export type Language = 'en' | 'bn';

export type ReportReason =
  | 'harassment'
  | 'inappropriate'
  | 'spam'
  | 'underage'
  | 'other';

export interface ChatMessage {
  id: string;
  sender: 'me' | 'stranger' | 'system';
  text: string;
  timestamp: number;
  reactions?: {
    me?: string;
    stranger?: string;
  };
  systemKind?:
    | 'connected'
    | 'video_started'
    | 'video_ended'
    | 'friend_saved'
    | 'partner_left';
}

export interface FriendRecord {
  id: string;
  alias: string;
  regionLabel: string;
  roomCode: string;
  addedAt: number;
}

export interface PeerMediaState {
  audioEnabled: boolean;
  videoEnabled: boolean;
}

export interface MatchInfo {
  roomId: string;
  mode: ChatMode;
  partnerRegion: RegionPreference;
  sharedInterests: string[];
  isInitiator: boolean;
  isPrivateRoom: boolean;
}

export type ClientEvent =
  | {
      type: 'match:find';
      mode: ChatMode;
      region: RegionPreference;
      interests: string[];
    }
  | {
      type: 'match:join_private';
      roomCode: string;
      mode: ChatMode;
      region: RegionPreference;
    }
  | { type: 'match:cancel' }
  | { type: 'chat:message'; id: string; text: string }
  | { type: 'chat:typing'; isTyping: boolean }
  | { type: 'chat:react'; messageId: string; emoji: string }
  | { type: 'chat:friend_request'; alias: string }
  | { type: 'chat:friend_accept'; alias: string }
  | { type: 'chat:friend_decline' }
  | { type: 'chat:leave' }
  | { type: 'chat:report'; reason: ReportReason; details: string }
  | { type: 'rtc:upgrade_request' }
  | { type: 'rtc:upgrade_accept' }
  | { type: 'rtc:upgrade_decline' }
  | { type: 'rtc:offer'; sdp: RTCSessionDescriptionInit }
  | { type: 'rtc:answer'; sdp: RTCSessionDescriptionInit }
  | { type: 'rtc:ice-candidate'; candidate: RTCIceCandidateInit }
  | { type: 'rtc:hangup' }
  | { type: 'rtc:media_state'; state: PeerMediaState }
  | { type: 'ping' };

export type ServerEvent =
  | {
      type: 'session:init';
      clientId: string;
      onlineCount: number;
      waitingCount: number;
    }
  | {
      type: 'presence:count';
      onlineCount: number;
      waitingCount: number;
    }
  | { type: 'match:waiting'; mode: ChatMode; region: RegionPreference; privateCode?: string }
  | { type: 'match:found'; match: MatchInfo }
  | { type: 'match:error'; message: string }
  | { type: 'chat:message'; id: string; text: string; timestamp: number }
  | { type: 'chat:ack'; id: string; timestamp: number }
  | { type: 'chat:typing'; isTyping: boolean }
  | { type: 'chat:react'; messageId: string; emoji: string }
  | { type: 'chat:friend_request'; alias: string }
  | { type: 'chat:friend_accept'; alias: string; roomCode: string }
  | { type: 'chat:friend_decline' }
  | { type: 'chat:partner_left'; reason: 'left' | 'reported' | 'disconnected' }
  | { type: 'chat:report_confirmed' }
  | { type: 'rtc:upgrade_request' }
  | { type: 'rtc:upgrade_accept'; isInitiator: boolean }
  | { type: 'rtc:upgrade_decline' }
  | { type: 'rtc:offer'; sdp: RTCSessionDescriptionInit }
  | { type: 'rtc:answer'; sdp: RTCSessionDescriptionInit }
  | { type: 'rtc:ice-candidate'; candidate: RTCIceCandidateInit }
  | { type: 'rtc:hangup' }
  | { type: 'rtc:media_state'; state: PeerMediaState }
  | { type: 'pong' };
