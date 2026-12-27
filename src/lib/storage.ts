import type { FriendRecord, Language } from './protocol';

const THEME_KEY = 'tsl_theme';
const LANG_KEY = 'tsl_lang';
const FRIENDS_KEY = 'tsl_friends';
const INTERESTS_KEY = 'tsl_interests';

export function loadTheme(): 'light' | 'dark' {
  try {
    const saved = localStorage.getItem(THEME_KEY);
    if (saved === 'dark' || saved === 'light') return saved;
  } catch {
    // ignore storage errors
  }
  return 'light';
}

export function saveTheme(theme: 'light' | 'dark'): void {
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // ignore storage errors
  }
}

export function loadLanguage(): Language {
  try {
    const saved = localStorage.getItem(LANG_KEY);
    if (saved === 'en' || saved === 'bn') return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function saveLanguage(lang: Language): void {
  try {
    localStorage.setItem(LANG_KEY, lang);
  } catch {
    // ignore storage errors
  }
}

export function loadFriends(): FriendRecord[] {
  try {
    const raw = localStorage.getItem(FRIENDS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is FriendRecord =>
        item &&
        typeof item.id === 'string' &&
        typeof item.alias === 'string' &&
        typeof item.roomCode === 'string' &&
        typeof item.addedAt === 'number'
    );
  } catch {
    return [];
  }
}

export function saveFriends(friends: FriendRecord[]): void {
  try {
    localStorage.setItem(FRIENDS_KEY, JSON.stringify(friends.slice(0, 50)));
  } catch {
    // ignore storage errors
  }
}

export function loadSavedInterests(): string[] {
  try {
    const raw = localStorage.getItem(INTERESTS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed.filter((s): s is string => typeof s === 'string') : [];
  } catch {
    return [];
  }
}

export function saveInterests(interests: string[]): void {
  try {
    localStorage.setItem(INTERESTS_KEY, JSON.stringify(interests));
  } catch {
    // ignore storage errors
  }
}
