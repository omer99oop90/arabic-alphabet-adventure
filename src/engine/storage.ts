import { ACHIEVEMENTS, LEVELS } from '../data/curriculum';
import type {
  AppSaveData,
  AudioSettings,
  AvatarId,
  ChildProfile,
  LevelProgress,
  RoundResult,
} from '../types/game';
import { createInitialLetterStatsMap, recordLetterAttempt } from './adaptiveEngine';

const LOCAL_STORAGE_KEY = 'aaa_save_v1';
const IDB_NAME = 'arabic_alphabet_adventure_db';
const IDB_STORE = 'save_state';
const IDB_KEY = 'app_save_v1';

export const DEFAULT_AUDIO_SETTINGS: AudioSettings = {
  voiceEnabled: true,
  voiceVolume: 0.95,
  sfxEnabled: true,
  sfxVolume: 0.8,
  musicEnabled: true,
  musicVolume: 0.25,
  speechRate: 1.0,
  gentleHints: true,
};

export function createInitialLevelsMap(): Record<number, LevelProgress> {
  const map: Record<number, LevelProgress> = {};
  for (const lvl of LEVELS) {
    map[lvl.id] = {
      levelId: lvl.id,
      unlocked: lvl.id === 1,
      completed: false,
      stars: 0,
      bestAccuracy: 0,
      attemptsCount: 0,
      lastPlayedAt: 0,
    };
  }
  return map;
}

export function createChildProfile(
  id: string,
  nameAr: string,
  avatar: AvatarId = 'fox'
): ChildProfile {
  return {
    id,
    nameAr: nameAr.trim() || 'البطل الصغير',
    avatar,
    createdAt: Date.now(),
    levels: createInitialLevelsMap(),
    letterStats: createInitialLetterStatsMap(),
    unlockedBadges: [],
    unlockedWorlds: [1],
    totalCorrectAnswers: 0,
    totalPlayTimeMs: 0,
    streakDays: 1,
  };
}

export function createDefaultSaveData(): AppSaveData {
  const defaultProfile = createChildProfile('hero_1', 'البطل الصغير', 'fox');
  return {
    version: 1,
    activeProfileId: defaultProfile.id,
    profiles: {
      [defaultProfile.id]: defaultProfile,
    },
    settings: { ...DEFAULT_AUDIO_SETTINGS },
  };
}

function hydrateProfile(raw: Partial<ChildProfile>, fallbackId: string): ChildProfile {
  const base = createChildProfile(raw.id ?? fallbackId, raw.nameAr ?? 'البطل الصغير', raw.avatar ?? 'fox');
  const mergedLevels = { ...base.levels };
  if (raw.levels) {
    for (const [key, val] of Object.entries(raw.levels)) {
      const id = Number(key);
      if (mergedLevels[id] && val) {
        mergedLevels[id] = { ...mergedLevels[id], ...val };
      }
    }
  }
  mergedLevels[1].unlocked = true;

  const mergedStats = { ...base.letterStats };
  if (raw.letterStats) {
    for (const [id, st] of Object.entries(raw.letterStats)) {
      if (mergedStats[id] && st) {
        mergedStats[id] = { ...mergedStats[id], ...st };
      }
    }
  }

  return {
    ...base,
    ...raw,
    levels: mergedLevels,
    letterStats: mergedStats,
    unlockedBadges: Array.isArray(raw.unlockedBadges) ? raw.unlockedBadges : [],
    unlockedWorlds:
      Array.isArray(raw.unlockedWorlds) && raw.unlockedWorlds.length > 0
        ? Array.from(new Set([1, ...raw.unlockedWorlds]))
        : [1],
  };
}

export function hydrateSaveData(parsed: unknown): AppSaveData {
  const fallback = createDefaultSaveData();
  if (!parsed || typeof parsed !== 'object') return fallback;
  const obj = parsed as Partial<AppSaveData>;
  if (!obj.profiles || typeof obj.profiles !== 'object') return fallback;

  const hydratedProfiles: Record<string, ChildProfile> = {};
  for (const [id, p] of Object.entries(obj.profiles)) {
    if (p && typeof p === 'object') {
      hydratedProfiles[id] = hydrateProfile(p, id);
    }
  }
  const profileIds = Object.keys(hydratedProfiles);
  if (profileIds.length === 0) return fallback;

  const activeProfileId =
    obj.activeProfileId && hydratedProfiles[obj.activeProfileId]
      ? obj.activeProfileId
      : profileIds[0];

  return {
    version: 1,
    activeProfileId,
    profiles: hydratedProfiles,
    settings: { ...DEFAULT_AUDIO_SETTINGS, ...(obj.settings ?? {}) },
  };
}

export function loadFromLocalStorage(): AppSaveData {
  try {
    const raw = window.localStorage.getItem(LOCAL_STORAGE_KEY);
    if (!raw) return createDefaultSaveData();
    return hydrateSaveData(JSON.parse(raw));
  } catch {
    return createDefaultSaveData();
  }
}

export function saveToLocalStorage(data: AppSaveData): void {
  try {
    window.localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(data));
  } catch {
    // Ignore quota errors in restricted environments
  }
}

function openIdb(): Promise<IDBDatabase | null> {
  if (typeof indexedDB === 'undefined') return Promise.resolve(null);
  return new Promise((resolve) => {
    try {
      const req = indexedDB.open(IDB_NAME, 1);
      req.onupgradeneeded = () => {
        const db = req.result;
        if (!db.objectStoreNames.contains(IDB_STORE)) {
          db.createObjectStore(IDB_STORE);
        }
      };
      req.onsuccess = () => resolve(req.result);
      req.onerror = () => resolve(null);
    } catch {
      resolve(null);
    }
  });
}

export async function loadSaveData(): Promise<AppSaveData> {
  const local = loadFromLocalStorage();
  const db = await openIdb();
  if (!db) return local;

  return new Promise((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const store = tx.objectStore(IDB_STORE);
      const req = store.get(IDB_KEY);
      req.onsuccess = () => {
        if (req.result) {
          const hydrated = hydrateSaveData(req.result);
          saveToLocalStorage(hydrated);
          resolve(hydrated);
        } else {
          resolve(local);
        }
      };
      req.onerror = () => resolve(local);
    } catch {
      resolve(local);
    }
  });
}

export async function persistSaveData(data: AppSaveData): Promise<void> {
  saveToLocalStorage(data);
  const db = await openIdb();
  if (!db) return;

  await new Promise<void>((resolve) => {
    try {
      const tx = db.transaction(IDB_STORE, 'readwrite');
      const store = tx.objectStore(IDB_STORE);
      store.put(data, IDB_KEY);
      tx.oncomplete = () => resolve();
      tx.onerror = () => resolve();
    } catch {
      resolve();
    }
  });
}

export function getTotalStars(profile: ChildProfile): number {
  return Object.values(profile.levels).reduce((sum, lvl) => sum + lvl.stars, 0);
}

export function calculateStarsForAccuracy(accuracy: number): 0 | 1 | 2 | 3 {
  if (accuracy >= 0.9) return 3;
  if (accuracy >= 0.72) return 2;
  if (accuracy >= 0.5) return 1;
  return 0;
}

export interface LevelCompletionOutcome {
  updatedProfile: ChildProfile;
  starsEarned: 0 | 1 | 2 | 3;
  passed: boolean;
  accuracy: number;
  newlyUnlockedBadges: string[];
  newlyUnlockedWorld: number | null;
}

export function evaluateAndApplyLevelResult(
  profile: ChildProfile,
  levelId: number,
  results: RoundResult[],
  durationMs: number,
  now = Date.now()
): LevelCompletionOutcome {
  let nextStats = profile.letterStats;
  for (const res of results) {
    nextStats = recordLetterAttempt(nextStats, res, now);
  }

  const correctCount = results.filter((r) => r.correct).length;
  const accuracy = results.length > 0 ? correctCount / results.length : 1;
  const starsEarned = calculateStarsForAccuracy(accuracy);
  const passed = starsEarned >= 1;

  const nextLevels = { ...profile.levels };
  const prevLvl = nextLevels[levelId] ?? {
    levelId,
    unlocked: true,
    completed: false,
    stars: 0,
    bestAccuracy: 0,
    attemptsCount: 0,
    lastPlayedAt: 0,
  };

  nextLevels[levelId] = {
    ...prevLvl,
    unlocked: true,
    completed: prevLvl.completed || passed,
    stars: Math.max(prevLvl.stars, starsEarned) as 0 | 1 | 2 | 3,
    bestAccuracy: Math.max(prevLvl.bestAccuracy, Math.round(accuracy * 100)),
    attemptsCount: prevLvl.attemptsCount + 1,
    lastPlayedAt: now,
  };

  let newlyUnlockedWorld: number | null = null;
  const nextWorlds = [...profile.unlockedWorlds];

  if (passed && levelId < 50) {
    const nextId = levelId + 1;
    if (nextLevels[nextId]) {
      nextLevels[nextId] = { ...nextLevels[nextId], unlocked: true };
    }
    const nextWorldId = Math.ceil(nextId / 10);
    if (!nextWorlds.includes(nextWorldId)) {
      nextWorlds.push(nextWorldId);
      newlyUnlockedWorld = nextWorldId;
    }
  }

  const nextProfile: ChildProfile = {
    ...profile,
    levels: nextLevels,
    letterStats: nextStats,
    unlockedWorlds: nextWorlds,
    totalCorrectAnswers: profile.totalCorrectAnswers + correctCount,
    totalPlayTimeMs: profile.totalPlayTimeMs + Math.max(1000, durationMs),
  };

  // Compute newly earned achievements
  const newlyUnlockedBadges: string[] = [];
  const badgeSet = new Set(profile.unlockedBadges);
  const totalStars = getTotalStars(nextProfile);
  const masteredCount = Object.values(nextProfile.letterStats).filter(
    (s) => s.status === 'mastered'
  ).length;
  const completedWorld = (wId: number) =>
    LEVELS.filter((l) => l.worldId === wId).every((l) => nextProfile.levels[l.id]?.completed);

  const checkBadge = (id: string, condition: boolean) => {
    if (condition && !badgeSet.has(id) && ACHIEVEMENTS.some((a) => a.id === id)) {
      badgeSet.add(id);
      newlyUnlockedBadges.push(id);
    }
  };

  checkBadge('first_step', passed);
  checkBadge('five_stars', totalStars >= 15);
  checkBadge('thirty_stars', totalStars >= 45);
  checkBadge('hundred_stars', totalStars >= 100);
  checkBadge('world_1_explorer', completedWorld(1));
  checkBadge('world_2_detective', completedWorld(2));
  checkBadge('world_3_architect', completedWorld(3));
  checkBadge('world_4_wordsmith', completedWorld(4));
  checkBadge('world_5_grandmaster', completedWorld(5));
  checkBadge('master_10_letters', masteredCount >= 10);
  checkBadge('master_all_28', masteredCount >= 28);
  checkBadge('accuracy_hero', passed && accuracy >= 1);
  checkBadge('persistent_learner', nextProfile.totalCorrectAnswers >= 50);

  nextProfile.unlockedBadges = Array.from(badgeSet);

  return {
    updatedProfile: nextProfile,
    starsEarned,
    passed,
    accuracy,
    newlyUnlockedBadges,
    newlyUnlockedWorld,
  };
}
