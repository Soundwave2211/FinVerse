import { getStoredValue, removeStoredValue, setStoredValue } from "@/lib/storage";

type UserStats = {
  studyMinutes: number;
  chaptersCompleted: number;
  gamesPlayed: number;
  completedChapterIds: number[];
  playedGameIds: number[];
  lastActiveAt: string;
};

type User = {
  username: string;
  password: string;
  stats: UserStats;
};

export type LeaderboardEntry = {
  rank: number;
  username: string;
  studyMinutes: number;
  studyHours: number;
  chaptersCompleted: number;
  gamesPlayed: number;
  lastActiveAt: string;
};

const USERS_STORAGE_KEY = "finverse_users_v2";
const LEGACY_USERS_STORAGE_KEY = "dhanshiksha_users_v2";
const CURRENT_USER_STORAGE_KEY = "finverse_current_user_v1";
const LEGACY_CURRENT_USER_STORAGE_KEY = "dhanshiksha_current_user_v1";

let users: User[] = [];
let loadPromise: Promise<void> | null = null;
let inMemoryCurrentUser: string | null = null;

async function safeGetItem(key: string): Promise<string | null> {
  try {
    return await getStoredValue(key);
  } catch {
    return null;
  }
}

async function safeSetItem(key: string, value: string): Promise<boolean> {
  try {
    await setStoredValue(key, value);
    return true;
  } catch {
    return false;
  }
}

async function safeRemoveItem(key: string): Promise<boolean> {
  try {
    await removeStoredValue(key);
    return true;
  } catch {
    return false;
  }
}

async function safeGetItemWithLegacy(
  key: string,
  legacyKey: string,
): Promise<string | null> {
  const currentValue = await safeGetItem(key);
  if (currentValue !== null) {
    return currentValue;
  }

  const legacyValue = await safeGetItem(legacyKey);
  if (legacyValue !== null) {
    await safeSetItem(key, legacyValue);
  }

  return legacyValue;
}

function createDefaultStats(): UserStats {
  return {
    studyMinutes: 0,
    chaptersCompleted: 0,
    gamesPlayed: 0,
    completedChapterIds: [],
    playedGameIds: [],
    lastActiveAt: new Date().toISOString(),
  };
}

function normalizeLegacyUsers(parsed: unknown): User[] {
  if (!Array.isArray(parsed)) {
    return [];
  }

  return parsed
    .map((item) => {
      if (!item || typeof item !== "object") {
        return null;
      }

      const maybeUser = item as Partial<User> & {
        username?: unknown;
        password?: unknown;
      };

      if (
        typeof maybeUser.username !== "string" ||
        typeof maybeUser.password !== "string"
      ) {
        return null;
      }

      const stats = maybeUser.stats;
      const normalizedStats: UserStats = {
        studyMinutes:
          typeof stats?.studyMinutes === "number"
            ? Math.max(0, Math.round(stats.studyMinutes))
            : 0,
        chaptersCompleted:
          typeof stats?.chaptersCompleted === "number"
            ? Math.max(0, Math.round(stats.chaptersCompleted))
            : 0,
        gamesPlayed:
          typeof stats?.gamesPlayed === "number"
            ? Math.max(0, Math.round(stats.gamesPlayed))
            : 0,
        completedChapterIds: Array.isArray(stats?.completedChapterIds)
          ? stats.completedChapterIds
              .filter(
                (value): value is number =>
                  typeof value === "number" && Number.isFinite(value),
              )
              .map((value) => Math.max(1, Math.round(value)))
          : [],
        playedGameIds: Array.isArray(stats?.playedGameIds)
          ? stats.playedGameIds
              .filter(
                (value): value is number =>
                  typeof value === "number" && Number.isFinite(value),
              )
              .map((value) => Math.max(1, Math.round(value)))
          : [],
        lastActiveAt:
          typeof stats?.lastActiveAt === "string"
            ? stats.lastActiveAt
            : new Date().toISOString(),
      };

      normalizedStats.chaptersCompleted =
        normalizedStats.completedChapterIds.length ||
        normalizedStats.chaptersCompleted;
      normalizedStats.gamesPlayed =
        normalizedStats.playedGameIds.length || normalizedStats.gamesPlayed;

      return {
        username: maybeUser.username,
        password: maybeUser.password,
        stats: normalizedStats,
      };
    })
    .filter((user): user is User => user !== null);
}

async function ensureLoaded(): Promise<void> {
  if (loadPromise) {
    return loadPromise;
  }

  loadPromise = (async () => {
    const raw = await safeGetItemWithLegacy(USERS_STORAGE_KEY, LEGACY_USERS_STORAGE_KEY);
    if (raw === null) {
      users = [];
      return;
    }

    try {
      users = normalizeLegacyUsers(JSON.parse(raw));
    } catch {
      users = [];
    }
  })();

  return loadPromise;
}

async function persistUsers(): Promise<void> {
  await safeSetItem(USERS_STORAGE_KEY, JSON.stringify(users));
}

function findUserIndex(username: string): number {
  return users.findIndex((user) => user.username === username);
}

export async function addUser(
  username: string,
  password: string,
): Promise<{ ok: boolean; message: string }> {
  await ensureLoaded();

  const normalized = username.trim().toLowerCase();
  const cleanPassword = password.trim();

  if (!normalized || !cleanPassword) {
    return { ok: false, message: "Username and password are required." };
  }

  const exists = users.some((user) => user.username === normalized);
  if (exists) {
    return { ok: false, message: "Username already exists. Please sign in." };
  }

  users.push({
    username: normalized,
    password: cleanPassword,
    stats: createDefaultStats(),
  });
  await persistUsers();
  await setCurrentUser(normalized);

  return { ok: true, message: "Profile created." };
}

export async function validateUser(
  username: string,
  password: string,
): Promise<boolean> {
  await ensureLoaded();

  const normalized = username.trim().toLowerCase();
  const cleanPassword = password.trim();

  const isValid = users.some(
    (user) => user.username === normalized && user.password === cleanPassword,
  );

  if (isValid) {
    await setCurrentUser(normalized);
  }

  return isValid;
}

export async function setCurrentUser(username: string | null): Promise<void> {
  if (!username) {
    inMemoryCurrentUser = null;
    await safeRemoveItem(CURRENT_USER_STORAGE_KEY);
    return;
  }

  inMemoryCurrentUser = username.trim().toLowerCase();
  await safeSetItem(CURRENT_USER_STORAGE_KEY, inMemoryCurrentUser);
}

export async function getCurrentUser(): Promise<string | null> {
  const current = await safeGetItemWithLegacy(
    CURRENT_USER_STORAGE_KEY,
    LEGACY_CURRENT_USER_STORAGE_KEY,
  );
  if (current) {
    const normalized = current.trim().toLowerCase();
    await ensureLoaded();
    if (findUserIndex(normalized) === -1) {
      inMemoryCurrentUser = null;
      await safeRemoveItem(CURRENT_USER_STORAGE_KEY);
      return null;
    }
    inMemoryCurrentUser = normalized;
    return normalized;
  }

  return inMemoryCurrentUser;
}

export async function signOut(): Promise<void> {
  await setCurrentUser(null);
}

async function addStudyProgress(
  username: string,
  details: {
    studyMinutes?: number;
    completedChapterId?: number;
    playedGameId?: number;
  },
): Promise<void> {
  await ensureLoaded();

  const normalized = username.trim().toLowerCase();
  const userIndex = findUserIndex(normalized);
  if (userIndex === -1) {
    return;
  }

  const user = users[userIndex];
  user.stats.studyMinutes += Math.max(0, Math.round(details.studyMinutes ?? 0));

  const completedChapterId =
    typeof details.completedChapterId === "number"
      ? Math.max(1, Math.round(details.completedChapterId))
      : null;
  if (
    completedChapterId &&
    !user.stats.completedChapterIds.includes(completedChapterId)
  ) {
    user.stats.completedChapterIds.push(completedChapterId);
  }

  const playedGameId =
    typeof details.playedGameId === "number"
      ? Math.max(1, Math.round(details.playedGameId))
      : null;
  if (playedGameId && !user.stats.playedGameIds.includes(playedGameId)) {
    user.stats.playedGameIds.push(playedGameId);
  }

  user.stats.chaptersCompleted = user.stats.completedChapterIds.length;
  user.stats.gamesPlayed = user.stats.playedGameIds.length;
  user.stats.lastActiveAt = new Date().toISOString();

  users[userIndex] = user;
  await persistUsers();
}

export async function recordChapterStudy(
  username: string,
  chapterId: number,
  minutes: number,
): Promise<void> {
  await addStudyProgress(username, {
    studyMinutes: minutes,
    completedChapterId: chapterId,
  });
}

export async function recordGameStudy(
  username: string,
  gameId: number,
  minutes: number,
): Promise<void> {
  await addStudyProgress(username, {
    studyMinutes: minutes,
    playedGameId: gameId,
  });
}

export async function getLeaderboard(limit = 20): Promise<LeaderboardEntry[]> {
  await ensureLoaded();

  const sorted = [...users].sort((a, b) => {
    if (b.stats.studyMinutes !== a.stats.studyMinutes) {
      return b.stats.studyMinutes - a.stats.studyMinutes;
    }

    return (
      b.stats.chaptersCompleted +
      b.stats.gamesPlayed -
      (a.stats.chaptersCompleted + a.stats.gamesPlayed)
    );
  });

  return sorted.slice(0, limit).map((user, index) => ({
    rank: index + 1,
    username: user.username,
    studyMinutes: user.stats.studyMinutes,
    studyHours: Number((user.stats.studyMinutes / 60).toFixed(1)),
    chaptersCompleted: user.stats.chaptersCompleted,
    gamesPlayed: user.stats.gamesPlayed,
    lastActiveAt: user.stats.lastActiveAt,
  }));
}

export async function getUserStats(
  username: string,
): Promise<LeaderboardEntry | null> {
  const leaderboard = await getLeaderboard(1000);
  const normalized = username.trim().toLowerCase();
  const entry = leaderboard.find((item) => item.username === normalized);

  return entry ?? null;
}

export async function getUsers(): Promise<User[]> {
  await ensureLoaded();
  return users;
}
