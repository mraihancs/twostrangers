import type { ReportReason } from './protocol';

export const MAX_MESSAGE_LENGTH = 1000;
export const MAX_INTERESTS = 6;
export const MAX_INTEREST_LENGTH = 24;
export const MAX_ALIAS_LENGTH = 24;
export const MAX_REPORT_DETAILS_LENGTH = 400;

export const ALLOWED_REACTIONS = ['❤️', '😂', '👍', '😮', '😢', '🙏'] as const;

export const REPORT_REASONS: readonly ReportReason[] = [
  'harassment',
  'inappropriate',
  'spam',
  'underage',
  'other',
];

const ROOM_CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

/**
 * Strips control characters (except newlines/tabs) and trims excessive whitespace.
 */
export function sanitizeMessageText(raw: unknown): string {
  if (typeof raw !== 'string') return '';
  const cleaned = raw
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, '')
    .replace(/\r\n/g, '\n')
    .trim();
  if (cleaned.length > MAX_MESSAGE_LENGTH) {
    return cleaned.slice(0, MAX_MESSAGE_LENGTH);
  }
  return cleaned;
}

/**
 * Sanitizes an optional friend display alias (never empty; defaults to Stranger).
 */
export function sanitizeAlias(raw: unknown): string {
  if (typeof raw !== 'string') return 'Stranger';
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F<>]/g, '')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, MAX_ALIAS_LENGTH);
  return cleaned || 'Stranger';
}

/**
 * Parses comma- or whitespace-delimited interests into unique normalized lowercase tags.
 */
export function parseInterests(raw: unknown): string[] {
  const list = Array.isArray(raw)
    ? raw
    : typeof raw === 'string'
      ? raw.split(/[,\n]+/)
      : [];

  const seen = new Set<string>();
  const result: string[] = [];

  for (const item of list) {
    if (typeof item !== 'string') continue;
    const tag = item
      .toLowerCase()
      .replace(/[\u0000-\u001F\u007F#<>]/g, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, MAX_INTEREST_LENGTH);

    if (!tag || seen.has(tag)) continue;
    seen.add(tag);
    result.push(tag);
    if (result.length >= MAX_INTERESTS) break;
  }

  return result;
}

/**
 * Validates and normalizes a private room code (4-12 uppercase alphanumeric characters).
 */
export function normalizeRoomCode(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const normalized = raw.toUpperCase().replace(/[^A-Z0-9]/g, '');
  if (normalized.length < 4 || normalized.length > 12) return null;
  return normalized;
}

/**
 * Generates an unambiguous uppercase room code suitable for sharing in URLs.
 */
export function generateRoomCode(length = 6): string {
  const safeLength = Math.max(4, Math.min(12, Math.floor(length)));
  let code = '';
  for (let i = 0; i < safeLength; i += 1) {
    const idx = Math.floor(Math.random() * ROOM_CODE_ALPHABET.length);
    code += ROOM_CODE_ALPHABET[idx];
  }
  return code;
}

/**
 * Validates a reaction emoji against the allowlist.
 */
export function isValidReaction(raw: unknown): raw is string {
  return typeof raw === 'string' && (ALLOWED_REACTIONS as readonly string[]).includes(raw);
}

/**
 * Validates report submission payloads strictly.
 */
export function validateReport(
  reason: unknown,
  details: unknown
): { ok: true; reason: ReportReason; details: string } | { ok: false; error: string } {
  if (typeof reason !== 'string' || !REPORT_REASONS.includes(reason as ReportReason)) {
    return { ok: false, error: 'Please choose a valid report reason.' };
  }
  const cleanedDetails =
    typeof details === 'string'
      ? details.replace(/[\u0000-\u001F\u007F]/g, '').trim().slice(0, MAX_REPORT_DETAILS_LENGTH)
      : '';
  return { ok: true, reason: reason as ReportReason, details: cleanedDetails };
}
