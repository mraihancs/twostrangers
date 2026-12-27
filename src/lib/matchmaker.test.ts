import test from 'node:test';
import assert from 'node:assert/strict';
import {
  Matchmaker,
  canPairEntries,
  findSharedInterests,
  scorePair,
} from './matchmaker';
import {
  generateRoomCode,
  isValidReaction,
  normalizeRoomCode,
  parseInterests,
  sanitizeAlias,
  sanitizeMessageText,
  validateReport,
} from './safety';

test('parseInterests normalizes, deduplicates, and caps tags', () => {
  const result = parseInterests('#Dhaka, Music, MUSIC, travel, cricket, coding, extra, ignored');
  assert.deepEqual(result, ['dhaka', 'music', 'travel', 'cricket', 'coding', 'extra']);
});

test('sanitizeMessageText strips control characters and trims length', () => {
  assert.equal(sanitizeMessageText('  Hello\u0000 World  '), 'Hello World');
  assert.equal(sanitizeMessageText('a'.repeat(1500)).length, 1000);
  assert.equal(sanitizeMessageText(123), '');
});

test('sanitizeAlias handles blank or unsafe input safely', () => {
  assert.equal(sanitizeAlias(''), 'Stranger');
  assert.equal(sanitizeAlias('  Rafi <BD>  '), 'Rafi BD');
});

test('room code generation and normalization', () => {
  const code = generateRoomCode(6);
  assert.equal(code.length, 6);
  assert.equal(normalizeRoomCode(` ${code.toLowerCase()} `), code);
  assert.equal(normalizeRoomCode('ab'), null);
});

test('reaction allowlist and report validation', () => {
  assert.equal(isValidReaction('❤️'), true);
  assert.equal(isValidReaction('<script>'), false);
  assert.equal(validateReport('spam', 'sending links').ok, true);
  assert.equal(validateReport('invalid_reason', '').ok, false);
});

test('matchmaker pairs two users with the same mode', () => {
  const mm = new Matchmaker();
  const first = mm.enqueue('a', 'text', 'worldwide', ['music'], 1000);
  assert.equal(first, null);
  assert.equal(mm.waitingCount, 1);

  const second = mm.enqueue('b', 'text', 'worldwide', ['music', 'movies'], 1200);
  assert.ok(second);
  assert.equal(second.room.mode, 'text');
  assert.deepEqual(second.room.sharedInterests, ['music']);
  assert.equal(mm.waitingCount, 0);
  assert.equal(mm.activeRoomCount, 1);
  assert.equal(mm.getPartnerId('a'), 'b');
  assert.equal(mm.getPartnerId('b'), 'a');
});

test('matchmaker prioritizes shared interests when scoring candidates', () => {
  const older = { clientId: 'older', mode: 'video' as const, region: 'worldwide' as const, interests: ['chess'], joinedAt: 1000 };
  const shared = { clientId: 'shared', mode: 'video' as const, region: 'worldwide' as const, interests: ['cricket', 'anime'], joinedAt: 1500 };
  const seeker = { clientId: 'seeker', mode: 'video' as const, region: 'worldwide' as const, interests: ['anime'], joinedAt: 2000 };
  assert.ok(scorePair(seeker, shared) > scorePair(seeker, older));

  // Verify live queue respects region isolation before fallback while matching exact region + interest
  const mm = new Matchmaker();
  mm.enqueue('bdUser', 'video', 'bd', ['chess'], 1000);
  mm.enqueue('globalUser', 'video', 'worldwide', ['cricket', 'anime'], 1500);
  const match = mm.enqueue('seeker', 'video', 'worldwide', ['anime'], 2000);
  assert.ok(match);
  assert.equal(match.entryA.clientId, 'globalUser');
  assert.deepEqual(match.room.sharedInterests, ['anime']);
  assert.equal(mm.waitingCount, 1);
});

test('matchmaker keeps text and video queues separate', () => {
  const mm = new Matchmaker();
  assert.equal(mm.enqueue('textUser', 'text', 'worldwide', [], 1000), null);
  assert.equal(mm.enqueue('videoUser', 'video', 'worldwide', [], 1100), null);
  assert.equal(mm.waitingCount, 2);
});

test('bd region preference waits before falling back to worldwide', () => {
  const bdSeeker = { clientId: 'bd1', mode: 'text' as const, region: 'bd' as const, interests: [], joinedAt: 1000 };
  const globalSeeker = { clientId: 'g1', mode: 'text' as const, region: 'worldwide' as const, interests: [], joinedAt: 1200 };

  assert.equal(canPairEntries(bdSeeker, globalSeeker, 5000), false);
  assert.equal(canPairEntries(bdSeeker, globalSeeker, 16500), true);

  const mm = new Matchmaker();
  assert.equal(mm.enqueue('bd1', 'text', 'bd', [], 1000), null);
  assert.equal(mm.enqueue('g1', 'text', 'worldwide', [], 2000), null);
  const swept = mm.sweepFallbackMatches(16500);
  assert.equal(swept.length, 1);
  assert.equal(mm.activeRoomCount, 1);
});

test('private room pairs two users sharing the same code', () => {
  const mm = new Matchmaker();
  const res1 = mm.joinPrivateRoom('host', 'DHK42A', 'text', 'bd', 1000);
  assert.equal(res1.status, 'waiting');

  const res2 = mm.joinPrivateRoom('guest', 'dhk42a', 'video', 'worldwide', 1500);
  assert.equal(res2.status, 'matched');
  if (res2.status === 'matched') {
    assert.equal(res2.result.room.isPrivateRoom, true);
    assert.equal(res2.result.room.mode, 'video');
  }
});

test('idempotency, rate limit, and disconnect cleanup', () => {
  const mm = new Matchmaker();
  mm.enqueue('u1', 'text', 'worldwide', [], 1000);
  const match = mm.enqueue('u2', 'text', 'worldwide', [], 1100);
  assert.ok(match);

  assert.equal(mm.recordMessageId(match.room.roomId, 'm1'), true);
  assert.equal(mm.recordMessageId(match.room.roomId, 'm1'), false);

  for (let i = 0; i < 10; i += 1) {
    assert.equal(mm.allowMessageRate('u1', 2000), true);
  }
  assert.equal(mm.allowMessageRate('u1', 2000), false);
  assert.equal(mm.allowMessageRate('u1', 7000), true);

  const left = mm.disconnect('u1');
  assert.ok(left);
  assert.equal(left.partnerId, 'u2');
  assert.equal(mm.activeRoomCount, 0);
  assert.equal(mm.getPartnerId('u2'), null);
});

test('findSharedInterests and scorePair work predictably', () => {
  assert.deepEqual(findSharedInterests(['a', 'b'], ['B', 'c']), ['b']);
  const s1 = scorePair(
    { clientId: '1', mode: 'text', region: 'bd', interests: ['dhaka'], joinedAt: 1000 },
    { clientId: '2', mode: 'text', region: 'bd', interests: ['dhaka'], joinedAt: 1000 }
  );
  const s2 = scorePair(
    { clientId: '1', mode: 'text', region: 'bd', interests: [], joinedAt: 1000 },
    { clientId: '2', mode: 'text', region: 'worldwide', interests: [], joinedAt: 1000 }
  );
  assert.ok(s1 > s2);
});
