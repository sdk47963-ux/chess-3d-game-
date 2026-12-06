import { GameMode, SavedMatchSummary, TimeControl, UserProfile } from './types';

const ACCOUNTS_KEY = 'grandmaster3d_accounts_v1';
const ACTIVE_USER_ID_KEY = 'grandmaster3d_active_userid_v1';

function readAccountsMap(): Record<string, UserProfile> {
  try {
    const raw = localStorage.getItem(ACCOUNTS_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' ? parsed : {};
  } catch {
    return {};
  }
}

function writeAccountsMap(map: Record<string, UserProfile>) {
  try {
    localStorage.setItem(ACCOUNTS_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota errors
  }
}

export function normalizeUserId(raw: string): string {
  return raw.trim().toUpperCase().replace(/\s+/g, '');
}

export function generateUserId(displayName?: string): string {
  const prefix =
    displayName && displayName.trim().length >= 2
      ? displayName
          .trim()
          .toUpperCase()
          .replace(/[^A-Z0-9]/g, '')
          .slice(0, 4) || 'GM'
      : 'GM';
  const num = Math.floor(1000 + Math.random() * 9000);
  return `${prefix}-${num}`;
}

export function getSavedAccounts(): UserProfile[] {
  const map = readAccountsMap();
  return Object.values(map).sort((a, b) => (b.lastLoginAt || 0) - (a.lastLoginAt || 0));
}

export function getActiveUser(): UserProfile | null {
  try {
    const activeId = localStorage.getItem(ACTIVE_USER_ID_KEY);
    if (!activeId) return null;
    if (activeId === 'GUEST') {
      return {
        userId: 'GUEST',
        displayName: 'Guest Player',
        isGuest: true,
        createdAt: Date.now(),
        lastLoginAt: Date.now(),
        streak: 1,
        puzzlesSolved: 0,
        ratings: { blitz: 400, bullet: 400, rapid: 400 },
        gamesPlayed: 0,
        wins: 0,
        losses: 0,
        draws: 0,
        history: [],
      };
    }
    const map = readAccountsMap();
    return map[normalizeUserId(activeId)] || null;
  } catch {
    return null;
  }
}

export function createAccount(params: {
  displayName: string;
  customUserId?: string;
  email?: string;
}): UserProfile {
  const cleanName = params.displayName.trim() || 'Chess Player';
  const rawId = params.customUserId?.trim() || generateUserId(cleanName);
  let userId = normalizeUserId(rawId);

  const map = readAccountsMap();
  // Ensure uniqueness if auto-generated or if user didn't intentionally overwrite
  if (!params.customUserId?.trim()) {
    while (map[userId]) {
      userId = generateUserId(cleanName);
    }
  }

  const now = Date.now();
  const profile: UserProfile = {
    userId,
    displayName: cleanName,
    email: params.email?.trim() || undefined,
    isGuest: false,
    createdAt: now,
    lastLoginAt: now,
    streak: 1,
    puzzlesSolved: 0,
    ratings: {
      blitz: 400,
      bullet: 400,
      rapid: 400,
    },
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    history: [],
  };

  map[userId] = profile;
  writeAccountsMap(map);
  localStorage.setItem(ACTIVE_USER_ID_KEY, userId);
  return profile;
}

export function loginWithUserId(
  identifier: string
): { ok: true; user: UserProfile } | { ok: false; error: string } {
  const trimmed = identifier.trim();
  if (!trimmed) {
    return { ok: false, error: 'Please enter your Login User ID or Email.' };
  }

  const map = readAccountsMap();
  const normId = normalizeUserId(trimmed);

  let found = map[normId];
  if (!found) {
    // Also check by email or exact display name match
    const lower = trimmed.toLowerCase();
    found = Object.values(map).find(
      (u) =>
        (u.email && u.email.toLowerCase() === lower) ||
        u.displayName.toLowerCase() === lower
    ) as UserProfile;
  }

  if (!found) {
    return {
      ok: false,
      error: `No saved profile found for "${trimmed}" on this browser. Check your User ID or create a new profile.`,
    };
  }

  const now = Date.now();
  const oneDayMs = 24 * 60 * 60 * 1000;
  const daysSince = Math.floor((now - (found.lastLoginAt || now)) / oneDayMs);
  const updated: UserProfile = {
    ...found,
    lastLoginAt: now,
    streak: daysSince >= 1 && daysSince <= 2 ? (found.streak || 1) + 1 : found.streak || 1,
  };

  map[found.userId] = updated;
  writeAccountsMap(map);
  localStorage.setItem(ACTIVE_USER_ID_KEY, found.userId);
  return { ok: true, user: updated };
}

export function loginAsGuest(): UserProfile {
  const guest: UserProfile = {
    userId: 'GUEST',
    displayName: 'Guest Player',
    isGuest: true,
    createdAt: Date.now(),
    lastLoginAt: Date.now(),
    streak: 1,
    puzzlesSolved: 0,
    ratings: { blitz: 400, bullet: 400, rapid: 400 },
    gamesPlayed: 0,
    wins: 0,
    losses: 0,
    draws: 0,
    history: [],
  };
  try {
    localStorage.setItem(ACTIVE_USER_ID_KEY, 'GUEST');
  } catch {
    // ignore
  }
  return guest;
}

export function logoutUser() {
  try {
    localStorage.removeItem(ACTIVE_USER_ID_KEY);
  } catch {
    // ignore
  }
}

export function recordMatchResult(
  user: UserProfile,
  summary: Omit<SavedMatchSummary, 'id' | 'playedAt'>
): UserProfile {
  if (user.isGuest) return user;

  const map = readAccountsMap();
  const existing = map[user.userId] || user;

  const delta = summary.result === 'win' ? 16 : summary.result === 'loss' ? -12 : 2;
  const tc: TimeControl = summary.timeControl;
  const nextRatings = { ...existing.ratings };

  if (tc === '3+2' || tc === '5+0') {
    nextRatings.blitz = Math.max(100, existing.ratings.blitz + delta);
  } else if (tc === '10+0' || tc === '15+10') {
    nextRatings.rapid = Math.max(100, existing.ratings.rapid + delta);
  } else {
    nextRatings.blitz = Math.max(100, existing.ratings.blitz + Math.round(delta / 2));
  }

  const newEntry: SavedMatchSummary = {
    ...summary,
    id: `${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    playedAt: Date.now(),
  };

  const updated: UserProfile = {
    ...existing,
    lastLoginAt: Date.now(),
    ratings: nextRatings,
    gamesPlayed: existing.gamesPlayed + 1,
    wins: existing.wins + (summary.result === 'win' ? 1 : 0),
    losses: existing.losses + (summary.result === 'loss' ? 1 : 0),
    draws: existing.draws + (summary.result === 'draw' ? 1 : 0),
    history: [newEntry, ...(existing.history || [])].slice(0, 30),
  };

  map[existing.userId] = updated;
  writeAccountsMap(map);
  return updated;
}

export function incrementPuzzleSolved(user: UserProfile): UserProfile {
  if (user.isGuest) return { ...user, puzzlesSolved: user.puzzlesSolved + 1 };
  const map = readAccountsMap();
  const existing = map[user.userId] || user;
  const updated: UserProfile = {
    ...existing,
    puzzlesSolved: (existing.puzzlesSolved || 0) + 1,
    lastLoginAt: Date.now(),
  };
  map[existing.userId] = updated;
  writeAccountsMap(map);
  return updated;
}
