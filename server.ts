import 'dotenv/config';
import express from 'express';
import http from 'http';
import path from 'path';
import { fileURLToPath } from 'url';
import { randomUUID } from 'crypto';
import { WebSocketServer, WebSocket } from 'ws';
import { Matchmaker, type MatchResult } from './src/lib/matchmaker';
import type { ClientEvent, RegionPreference, ServerEvent } from './src/lib/protocol';
import {
  generateRoomCode,
  isValidReaction,
  parseInterests,
  sanitizeAlias,
  sanitizeMessageText,
  validateReport,
} from './src/lib/safety';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT || 3000);
const isProduction = process.env.NODE_ENV === 'production';

interface ClientConnection {
  id: string;
  ws: WebSocket;
  isAlive: boolean;
  region: RegionPreference;
}

interface SafetyReportRecord {
  id: string;
  reporterId: string;
  roomId: string;
  reason: string;
  details: string;
  createdAt: number;
}

const clients = new Map<string, ClientConnection>();
const matchmaker = new Matchmaker();
const safetyReports: SafetyReportRecord[] = [];
const MAX_REPORTS_MEMORY = 200;

function send(ws: WebSocket, event: ServerEvent): void {
  if (ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify(event));
  }
}

function sendToClient(clientId: string, event: ServerEvent): void {
  const client = clients.get(clientId);
  if (client) send(client.ws, event);
}

function broadcastPresence(): void {
  const payload: ServerEvent = {
    type: 'presence:count',
    onlineCount: clients.size,
    waitingCount: matchmaker.waitingCount,
  };
  const serialized = JSON.stringify(payload);
  for (const client of clients.values()) {
    if (client.ws.readyState === WebSocket.OPEN) {
      client.ws.send(serialized);
    }
  }
}

function notifyMatch(result: MatchResult): void {
  const { room, entryA, entryB } = result;
  sendToClient(entryA.clientId, {
    type: 'match:found',
    match: {
      roomId: room.roomId,
      mode: room.mode,
      partnerRegion: entryB.region,
      sharedInterests: room.sharedInterests,
      isInitiator: true,
      isPrivateRoom: room.isPrivateRoom,
    },
  });
  sendToClient(entryB.clientId, {
    type: 'match:found',
    match: {
      roomId: room.roomId,
      mode: room.mode,
      partnerRegion: entryA.region,
      sharedInterests: room.sharedInterests,
      isInitiator: false,
      isPrivateRoom: room.isPrivateRoom,
    },
  });
}

function handleClientEvent(client: ClientConnection, raw: unknown): void {
  if (!raw || typeof raw !== 'object') return;
  const event = raw as Partial<ClientEvent>;

  switch (event.type) {
    case 'ping': {
      send(client.ws, { type: 'pong' });
      return;
    }

    case 'match:find': {
      const mode = event.mode === 'video' ? 'video' : 'text';
      const region: RegionPreference = event.region === 'bd' ? 'bd' : 'worldwide';
      const interests = parseInterests(event.interests);
      client.region = region;

      // If client was previously in a room, notify the old partner
      const oldRoomPartner = matchmaker.getPartnerId(client.id);
      const match = matchmaker.enqueue(client.id, mode, region, interests, Date.now());
      if (oldRoomPartner) {
        sendToClient(oldRoomPartner, { type: 'chat:partner_left', reason: 'left' });
      }

      if (match) {
        notifyMatch(match);
      } else {
        send(client.ws, { type: 'match:waiting', mode, region });
      }
      broadcastPresence();
      return;
    }

    case 'match:join_private': {
      const mode = event.mode === 'video' ? 'video' : 'text';
      const region: RegionPreference = event.region === 'bd' ? 'bd' : 'worldwide';
      client.region = region;

      const oldRoomPartner = matchmaker.getPartnerId(client.id);
      const outcome = matchmaker.joinPrivateRoom(
        client.id,
        typeof event.roomCode === 'string' ? event.roomCode : '',
        mode,
        region,
        Date.now()
      );
      if (oldRoomPartner) {
        sendToClient(oldRoomPartner, { type: 'chat:partner_left', reason: 'left' });
      }

      if (outcome.status === 'invalid') {
        send(client.ws, { type: 'match:error', message: 'Invalid room code.' });
      } else if (outcome.status === 'waiting') {
        send(client.ws, {
          type: 'match:waiting',
          mode,
          region,
          privateCode: outcome.roomCode,
        });
      } else {
        notifyMatch(outcome.result);
      }
      broadcastPresence();
      return;
    }

    case 'match:cancel': {
      matchmaker.removeFromQueues(client.id);
      broadcastPresence();
      return;
    }

    case 'chat:message': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;

      const text = sanitizeMessageText(event.text);
      if (!text) return;

      const msgId =
        typeof event.id === 'string' && event.id.length > 0 && event.id.length <= 80
          ? event.id
          : randomUUID();

      if (!matchmaker.allowMessageRate(client.id, Date.now())) {
        send(client.ws, {
          type: 'match:error',
          message: 'You are sending messages too fast. Please wait a moment.',
        });
        return;
      }

      if (!matchmaker.recordMessageId(room.roomId, msgId)) {
        return; // idempotent duplicate skip
      }

      const timestamp = Date.now();
      send(client.ws, { type: 'chat:ack', id: msgId, timestamp });
      sendToClient(partnerId, { type: 'chat:message', id: msgId, text, timestamp });
      return;
    }

    case 'chat:typing': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId) return;
      sendToClient(partnerId, { type: 'chat:typing', isTyping: Boolean(event.isTyping) });
      return;
    }

    case 'chat:react': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId) return;
      if (typeof event.messageId !== 'string' || !isValidReaction(event.emoji)) return;
      sendToClient(partnerId, {
        type: 'chat:react',
        messageId: event.messageId,
        emoji: event.emoji,
      });
      return;
    }

    case 'chat:friend_request': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.friendRequestFrom = client.id;
      sendToClient(partnerId, {
        type: 'chat:friend_request',
        alias: sanitizeAlias(event.alias),
      });
      return;
    }

    case 'chat:friend_accept': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      const roomCode = generateRoomCode(6);
      const accepterAlias = sanitizeAlias(event.alias);
      room.friendRequestFrom = null;
      sendToClient(partnerId, {
        type: 'chat:friend_accept',
        alias: accepterAlias,
        roomCode,
      });
      send(client.ws, {
        type: 'chat:friend_accept',
        alias: 'Friend',
        roomCode,
      });
      return;
    }

    case 'chat:friend_decline': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.friendRequestFrom = null;
      sendToClient(partnerId, { type: 'chat:friend_decline' });
      return;
    }

    case 'chat:leave': {
      const left = matchmaker.leaveRoom(client.id);
      if (left) {
        sendToClient(left.partnerId, { type: 'chat:partner_left', reason: 'left' });
      }
      broadcastPresence();
      return;
    }

    case 'chat:report': {
      const validation = validateReport(event.reason, event.details);
      if (!validation.ok) {
        send(client.ws, { type: 'match:error', message: validation.error });
        return;
      }
      const left = matchmaker.leaveRoom(client.id);
      if (left) {
        safetyReports.push({
          id: randomUUID(),
          reporterId: client.id,
          roomId: left.room.roomId,
          reason: validation.reason,
          details: validation.details,
          createdAt: Date.now(),
        });
        if (safetyReports.length > MAX_REPORTS_MEMORY) {
          safetyReports.shift();
        }
        sendToClient(left.partnerId, { type: 'chat:partner_left', reason: 'reported' });
      }
      send(client.ws, { type: 'chat:report_confirmed' });
      broadcastPresence();
      return;
    }

    case 'rtc:upgrade_request': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.upgradeRequestFrom = client.id;
      sendToClient(partnerId, { type: 'rtc:upgrade_request' });
      return;
    }

    case 'rtc:upgrade_accept': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.mode = 'video';
      room.upgradeRequestFrom = null;
      // Requester initiates the WebRTC offer
      sendToClient(partnerId, { type: 'rtc:upgrade_accept', isInitiator: true });
      send(client.ws, { type: 'rtc:upgrade_accept', isInitiator: false });
      return;
    }

    case 'rtc:upgrade_decline': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.upgradeRequestFrom = null;
      sendToClient(partnerId, { type: 'rtc:upgrade_decline' });
      return;
    }

    case 'rtc:offer': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId || !event.sdp) return;
      sendToClient(partnerId, { type: 'rtc:offer', sdp: event.sdp });
      return;
    }

    case 'rtc:answer': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId || !event.sdp) return;
      sendToClient(partnerId, { type: 'rtc:answer', sdp: event.sdp });
      return;
    }

    case 'rtc:ice-candidate': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId || !event.candidate) return;
      sendToClient(partnerId, { type: 'rtc:ice-candidate', candidate: event.candidate });
      return;
    }

    case 'rtc:hangup': {
      const room = matchmaker.getRoomForClient(client.id);
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!room || !partnerId) return;
      room.mode = 'text';
      sendToClient(partnerId, { type: 'rtc:hangup' });
      return;
    }

    case 'rtc:media_state': {
      const partnerId = matchmaker.getPartnerId(client.id);
      if (!partnerId || !event.state) return;
      sendToClient(partnerId, {
        type: 'rtc:media_state',
        state: {
          audioEnabled: Boolean(event.state.audioEnabled),
          videoEnabled: Boolean(event.state.videoEnabled),
        },
      });
      return;
    }

    default:
      return;
  }
}

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '64kb' }));

  app.get('/api/health', (_req, res) => {
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
  });

  app.get('/api/stats', (_req, res) => {
    res.json({
      onlineCount: clients.size,
      waitingCount: matchmaker.waitingCount,
      activeRooms: matchmaker.activeRoomCount,
    });
  });

  const server = http.createServer(app);
  const wss = new WebSocketServer({ server, path: '/ws', maxPayload: 128 * 1024 });

  wss.on('connection', (ws: WebSocket) => {
    const client: ClientConnection = {
      id: randomUUID(),
      ws,
      isAlive: true,
      region: 'worldwide',
    };
    clients.set(client.id, client);

    send(ws, {
      type: 'session:init',
      clientId: client.id,
      onlineCount: clients.size,
      waitingCount: matchmaker.waitingCount,
    });
    broadcastPresence();

    ws.on('pong', () => {
      client.isAlive = true;
    });

    ws.on('message', (data) => {
      try {
        const parsed = JSON.parse(data.toString());
        handleClientEvent(client, parsed);
      } catch {
        // Ignore malformed JSON frames safely
      }
    });

    ws.on('close', () => {
      clients.delete(client.id);
      const left = matchmaker.disconnect(client.id);
      if (left) {
        sendToClient(left.partnerId, { type: 'chat:partner_left', reason: 'disconnected' });
      }
      broadcastPresence();
    });

    ws.on('error', () => {
      // Close handler performs cleanup
    });
  });

  // Periodic fallback match sweep for BD seekers waiting >15s
  const fallbackTimer = setInterval(() => {
    const matches = matchmaker.sweepFallbackMatches(Date.now());
    for (const match of matches) {
      notifyMatch(match);
    }
    if (matches.length > 0) broadcastPresence();
  }, 2000);

  // Heartbeat to prune dead sockets
  const heartbeatTimer = setInterval(() => {
    for (const client of clients.values()) {
      if (!client.isAlive) {
        client.ws.terminate();
        continue;
      }
      client.isAlive = false;
      client.ws.ping();
    }
  }, 30_000);

  wss.on('close', () => {
    clearInterval(fallbackTimer);
    clearInterval(heartbeatTimer);
  });

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(__dirname, __dirname.endsWith('dist') ? '.' : 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  server.listen(PORT, '0.0.0.0', () => {
    console.log(`Two Strangers Live server listening on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
