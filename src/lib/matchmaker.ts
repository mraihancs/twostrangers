import type { ChatMode, RegionPreference } from './protocol';
import { normalizeRoomCode, parseInterests } from './safety';

export interface QueueEntry {
  clientId: string;
  mode: ChatMode;
  region: RegionPreference;
  interests: string[];
  joinedAt: number;
}

export interface RoomRecord {
  roomId: string;
  mode: ChatMode;
  members: [string, string];
  sharedInterests: string[];
  createdAt: number;
  isPrivateRoom: boolean;
  seenMessageIds: Set<string>;
  friendRequestFrom: string | null;
  upgradeRequestFrom: string | null;
}

export interface MatchResult {
  room: RoomRecord;
  entryA: QueueEntry;
  entryB: QueueEntry;
}

/**
 * Computes normalized shared interests between two queue entries.
 */
export function findSharedInterests(a: string[], b: string[]): string[] {
  const setB = new Set(b.map((t) => t.toLowerCase()));
  return a.filter((t) => setB.has(t.toLowerCase()));
}

/**
 * Determines whether two entries are allowed to pair on mode and region.
 * Entries asking for `bd` match only `bd` until they have waited long enough,
 * or immediately with another `bd` user; `worldwide` matches anyone on the same mode.
 */
export function canPairEntries(
  a: QueueEntry,
  b: QueueEntry,
  now: number,
  bdFallbackMs = 15_000
): boolean {
  if (a.clientId === b.clientId) return false;
  if (a.mode !== b.mode) return false;

  if (a.region === 'bd' && b.region === 'bd') return true;
  if (a.region === 'worldwide' && b.region === 'worldwide') return true;

  // One prefers BD, one is Worldwide: allow if the BD seeker has waited past fallback window
  const bdEntry = a.region === 'bd' ? a : b;
  return now - bdEntry.joinedAt >= bdFallbackMs;
}

/**
 * Higher score wins when selecting the best candidate from the queue.
 */
export function scorePair(a: QueueEntry, b: QueueEntry): number {
  const shared = findSharedInterests(a.interests, b.interests).length;
  const exactRegion = a.region === b.region ? 10 : 0;
  // Earlier wait gets slight priority tie-breaker
  const ageBonus = Math.max(0, 1 - Math.abs(a.joinedAt - b.joinedAt) / 60_000);
  return shared * 25 + exactRegion + ageBonus;
}

/**
 * In-memory, server-authoritative matchmaking queue & room manager.
 * Completely deterministic and decoupled from WebSocket transport for fast unit testing.
 */
export class Matchmaker {
  private queue = new Map<string, QueueEntry>();
  private rooms = new Map<string, RoomRecord>();
  private clientToRoom = new Map<string, string>();
  private privateWaiting = new Map<string, QueueEntry>();
  private clientToPrivateCode = new Map<string, string>();
  private messageTimestamps = new Map<string, number[]>();
  private roomCounter = 0;

  get waitingCount(): number {
    return this.queue.size + this.privateWaiting.size;
  }

  get activeRoomCount(): number {
    return this.rooms.size;
  }

  getRoomForClient(clientId: string): RoomRecord | null {
    const roomId = this.clientToRoom.get(clientId);
    if (!roomId) return null;
    return this.rooms.get(roomId) ?? null;
  }

  getPartnerId(clientId: string): string | null {
    const room = this.getRoomForClient(clientId);
    if (!room) return null;
    return room.members[0] === clientId ? room.members[1] : room.members[0];
  }

  enqueue(
    clientId: string,
    mode: ChatMode,
    region: RegionPreference,
    interests: string[],
    now = Date.now()
  ): MatchResult | null {
    this.removeFromQueues(clientId);
    const existingRoom = this.getRoomForClient(clientId);
    if (existingRoom) {
      this.destroyRoom(existingRoom.roomId);
    }

    const entry: QueueEntry = {
      clientId,
      mode,
      region,
      interests: parseInterests(interests),
      joinedAt: now,
    };

    let bestCandidate: QueueEntry | null = null;
    let bestScore = -1;

    for (const candidate of this.queue.values()) {
      if (!canPairEntries(entry, candidate, now)) continue;
      const score = scorePair(entry, candidate);
      if (score > bestScore) {
        bestScore = score;
        bestCandidate = candidate;
      }
    }

    if (bestCandidate) {
      this.queue.delete(bestCandidate.clientId);
      const room = this.createRoom(bestCandidate, entry, now, false);
      return { room, entryA: bestCandidate, entryB: entry };
    }

    this.queue.set(clientId, entry);
    return null;
  }

  /**
   * Attempts a periodic pass for BD-preference seekers whose fallback timer elapsed.
   */
  sweepFallbackMatches(now = Date.now()): MatchResult[] {
    const matches: MatchResult[] = [];
    const entries = Array.from(this.queue.values()).sort((a, b) => a.joinedAt - b.joinedAt);
    const matched = new Set<string>();

    for (let i = 0; i < entries.length; i += 1) {
      const a = entries[i];
      if (matched.has(a.clientId)) continue;

      for (let j = i + 1; j < entries.length; j += 1) {
        const b = entries[j];
        if (matched.has(b.clientId)) continue;
        if (!canPairEntries(a, b, now)) continue;

        this.queue.delete(a.clientId);
        this.queue.delete(b.clientId);
        matched.add(a.clientId);
        matched.add(b.clientId);
        const room = this.createRoom(a, b, now, false);
        matches.push({ room, entryA: a, entryB: b });
        break;
      }
    }

    return matches;
  }

  /**
   * Joins or creates a waiting private invite room identified by `roomCode`.
   */
  joinPrivateRoom(
    clientId: string,
    rawRoomCode: string,
    mode: ChatMode,
    region: RegionPreference,
    now = Date.now()
  ): { status: 'waiting'; roomCode: string } | { status: 'matched'; result: MatchResult } | { status: 'invalid' } {
    const roomCode = normalizeRoomCode(rawRoomCode);
    if (!roomCode) return { status: 'invalid' };

    this.removeFromQueues(clientId);
    const existingRoom = this.getRoomForClient(clientId);
    if (existingRoom) {
      this.destroyRoom(existingRoom.roomId);
    }

    const entry: QueueEntry = {
      clientId,
      mode,
      region,
      interests: [],
      joinedAt: now,
    };

    const waitingHost = this.privateWaiting.get(roomCode);
    if (waitingHost && waitingHost.clientId !== clientId) {
      this.privateWaiting.delete(roomCode);
      this.clientToPrivateCode.delete(waitingHost.clientId);
      const roomMode: ChatMode =
        waitingHost.mode === 'video' || entry.mode === 'video' ? 'video' : 'text';
      const room = this.createRoom(
        { ...waitingHost, mode: roomMode },
        { ...entry, mode: roomMode },
        now,
        true,
        `priv_${roomCode}`
      );
      return {
        status: 'matched',
        result: { room, entryA: { ...waitingHost, mode: roomMode }, entryB: { ...entry, mode: roomMode } },
      };
    }

    this.privateWaiting.set(roomCode, entry);
    this.clientToPrivateCode.set(clientId, roomCode);
    return { status: 'waiting', roomCode };
  }

  removeFromQueues(clientId: string): boolean {
    const removedQueue = this.queue.delete(clientId);
    const privCode = this.clientToPrivateCode.get(clientId);
    let removedPriv = false;
    if (privCode) {
      this.clientToPrivateCode.delete(clientId);
      const waiter = this.privateWaiting.get(privCode);
      if (waiter && waiter.clientId === clientId) {
        this.privateWaiting.delete(privCode);
        removedPriv = true;
      }
    }
    return removedQueue || removedPriv;
  }

  /**
   * Idempotency check for chat messages: returns true only the first time messageId is seen.
   */
  recordMessageId(roomId: string, messageId: string): boolean {
    const room = this.rooms.get(roomId);
    if (!room) return false;
    if (!messageId || messageId.length > 80) return false;
    if (room.seenMessageIds.has(messageId)) return false;

    // Keep memory bounded inside long conversations
    if (room.seenMessageIds.size > 2000) {
      const oldest = room.seenMessageIds.values().next().value;
      if (oldest) room.seenMessageIds.delete(oldest);
    }
    room.seenMessageIds.add(messageId);
    return true;
  }

  /**
   * Simple sliding-window rate limiter (default: 10 messages per 4 seconds).
   */
  allowMessageRate(
    clientId: string,
    now = Date.now(),
    maxCount = 10,
    windowMs = 4000
  ): boolean {
    const recent = (this.messageTimestamps.get(clientId) ?? []).filter(
      (ts) => now - ts < windowMs
    );
    if (recent.length >= maxCount) {
      this.messageTimestamps.set(clientId, recent);
      return false;
    }
    recent.push(now);
    this.messageTimestamps.set(clientId, recent);
    return true;
  }

  leaveRoom(clientId: string): { room: RoomRecord; partnerId: string } | null {
    const room = this.getRoomForClient(clientId);
    if (!room) return null;
    const partnerId = room.members[0] === clientId ? room.members[1] : room.members[0];
    this.destroyRoom(room.roomId);
    return { room, partnerId };
  }

  disconnect(clientId: string): { room: RoomRecord; partnerId: string } | null {
    this.removeFromQueues(clientId);
    this.messageTimestamps.delete(clientId);
    return this.leaveRoom(clientId);
  }

  private createRoom(
    entryA: QueueEntry,
    entryB: QueueEntry,
    now: number,
    isPrivateRoom: boolean,
    customRoomId?: string
  ): RoomRecord {
    this.roomCounter += 1;
    const roomId = customRoomId ? `${customRoomId}_${this.roomCounter}` : `room_${now}_${this.roomCounter}`;
    const room: RoomRecord = {
      roomId,
      mode: entryA.mode,
      members: [entryA.clientId, entryB.clientId],
      sharedInterests: findSharedInterests(entryA.interests, entryB.interests),
      createdAt: now,
      isPrivateRoom,
      seenMessageIds: new Set<string>(),
      friendRequestFrom: null,
      upgradeRequestFrom: null,
    };
    this.rooms.set(roomId, room);
    this.clientToRoom.set(entryA.clientId, roomId);
    this.clientToRoom.set(entryB.clientId, roomId);
    return room;
  }

  private destroyRoom(roomId: string): void {
    const room = this.rooms.get(roomId);
    if (!room) return;
    this.rooms.delete(roomId);
    for (const memberId of room.members) {
      if (this.clientToRoom.get(memberId) === roomId) {
        this.clientToRoom.delete(memberId);
      }
    }
  }
}
