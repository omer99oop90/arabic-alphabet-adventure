import { ALL_LETTER_IDS, LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import type {
  ChildProfile,
  LetterStats,
  LevelDef,
  MasteryStatus,
  RoundResult,
  SkillPillar,
} from '../types/game';

export function createEmptyLetterStats(letterId: string): LetterStats {
  return {
    letterId,
    attempts: 0,
    correct: 0,
    errors: 0,
    totalResponseMs: 0,
    recentStreak: 0,
    recentErrors: 0,
    contextsSeen: [],
    confusedWith: {},
    lastPracticedAt: 0,
    masteryScore: 0,
    status: 'unseen',
  };
}

export function createInitialLetterStatsMap(): Record<string, LetterStats> {
  const map: Record<string, LetterStats> = {};
  for (const id of ALL_LETTER_IDS) {
    map[id] = createEmptyLetterStats(id);
  }
  return map;
}

export function computeMastery(stats: LetterStats): { score: number; status: MasteryStatus } {
  if (stats.attempts === 0) {
    return { score: 0, status: 'unseen' };
  }

  const accuracy = stats.correct / stats.attempts;
  const contextBreadth = Math.min(1, stats.contextsSeen.length / 3);
  const avgMs = stats.totalResponseMs / stats.attempts;
  // Ideal response <= 4500ms for children, decays gently up to 14000ms
  const fluency = Math.max(0, Math.min(1, 1 - (avgMs - 4500) / 9500));
  const streakFactor = Math.min(1, stats.recentStreak / 4);
  const volumeFactor = Math.min(1, stats.attempts / 4);

  const rawScore =
    (accuracy * 0.52 +
      contextBreadth * 0.24 +
      fluency * 0.1 +
      streakFactor * 0.14) *
    (0.45 + 0.55 * volumeFactor) *
    100;

  const score = Math.max(0, Math.min(100, Math.round(rawScore)));

  if (stats.recentErrors >= 2 || (stats.attempts >= 2 && accuracy < 0.6)) {
    return { score, status: 'needs_review' };
  }

  // Never mark mastered from a single attempt; require multiple attempts and >=2 distinct contexts
  if (
    stats.attempts >= 4 &&
    accuracy >= 0.8 &&
    stats.contextsSeen.length >= 2 &&
    stats.recentStreak >= 2 &&
    stats.recentErrors === 0
  ) {
    return { score, status: 'mastered' };
  }

  if (stats.attempts >= 2 && score >= 45) {
    return { score, status: 'practicing' };
  }

  return { score, status: 'learning' };
}

export function recordLetterAttempt(
  prevStats: Record<string, LetterStats>,
  result: RoundResult,
  now = Date.now()
): Record<string, LetterStats> {
  const current = prevStats[result.targetLetterId] ?? createEmptyLetterStats(result.targetLetterId);
  const nextContexts = current.contextsSeen.includes(result.skillPillar)
    ? current.contextsSeen
    : [...current.contextsSeen, result.skillPillar];

  const nextConfused = { ...current.confusedWith };
  if (!result.correct && result.chosenLetterId && result.chosenLetterId !== result.targetLetterId) {
    nextConfused[result.chosenLetterId] = (nextConfused[result.chosenLetterId] ?? 0) + 1;
  }

  const clampedMs = Math.max(400, Math.min(20000, result.responseMs));
  const updated: LetterStats = {
    ...current,
    attempts: current.attempts + 1,
    correct: current.correct + (result.correct ? 1 : 0),
    errors: current.errors + (result.correct ? 0 : 1),
    totalResponseMs: current.totalResponseMs + clampedMs,
    recentStreak: result.correct ? current.recentStreak + 1 : 0,
    recentErrors: result.correct ? 0 : current.recentErrors + 1,
    contextsSeen: nextContexts,
    confusedWith: nextConfused,
    lastPracticedAt: now,
    masteryScore: 0,
    status: 'learning',
  };

  const { score, status } = computeMastery(updated);
  updated.masteryScore = score;
  updated.status = status;

  return {
    ...prevStats,
    [result.targetLetterId]: updated,
  };
}

export function getWeakLetters(profile: ChildProfile): LetterStats[] {
  return Object.values(profile.letterStats)
    .filter((s) => s.status === 'needs_review' || (s.attempts > 0 && s.errors > 0 && s.masteryScore < 70))
    .sort((a, b) => {
      if (a.status === 'needs_review' && b.status !== 'needs_review') return -1;
      if (b.status === 'needs_review' && a.status !== 'needs_review') return 1;
      return a.masteryScore - b.masteryScore;
    });
}

export interface ConfusionPair {
  targetId: string;
  confusedWithId: string;
  count: number;
}

export function getTopConfusionPairs(profile: ChildProfile, limit = 8): ConfusionPair[] {
  const pairs: ConfusionPair[] = [];
  for (const stats of Object.values(profile.letterStats)) {
    for (const [otherId, count] of Object.entries(stats.confusedWith)) {
      if (count > 0 && LETTER_BY_ID[otherId]) {
        pairs.push({ targetId: stats.letterId, confusedWithId: otherId, count });
      }
    }
  }
  return pairs.sort((a, b) => b.count - a.count).slice(0, limit);
}

/**
 * Selects target letters for a level, never in alphabetical order,
 * dynamically injecting letters that need reinforcement into adaptive slots.
 */
export function selectAdaptiveTargetsForLevel(
  level: LevelDef,
  profile: ChildProfile,
  seed = Date.now()
): string[] {
  const corePool = shuffleNonAlphabetical(
    level.targetLetterIds.filter((id) => Boolean(LETTER_BY_ID[id])),
    seed
  );

  const weakLetters = getWeakLetters(profile)
    .map((s) => s.letterId)
    .filter((id) => Boolean(LETTER_BY_ID[id]));

  // Never repeat the exact same letter consecutively
  const chosen: string[] = [];
  const coreRounds = Math.max(1, level.roundCount - level.adaptiveSlots);

  for (let i = 0; i < coreRounds; i++) {
    const candidate = corePool[i % corePool.length];
    chosen.push(candidate);
  }

  // Inject adaptive weak letters (or unmastered core letters if no weak letters yet)
  const adaptivePool =
    weakLetters.length > 0
      ? weakLetters
      : corePool.filter((id) => (profile.letterStats[id]?.status ?? 'unseen') !== 'mastered');

  for (let i = 0; i < level.adaptiveSlots; i++) {
    const fallback = corePool[(coreRounds + i) % corePool.length];
    const candidate = adaptivePool.length > 0 ? adaptivePool[i % adaptivePool.length] : fallback;
    chosen.push(candidate);
  }

  // Shuffle and prevent consecutive duplicates where possible
  const shuffled = shuffleNonAlphabetical(chosen, seed + 7919);
  for (let i = 1; i < shuffled.length; i++) {
    if (shuffled[i] === shuffled[i - 1]) {
      const swapIdx = shuffled.findIndex((item, idx) => idx > i && item !== shuffled[i - 1]);
      if (swapIdx !== -1) {
        [shuffled[i], shuffled[swapIdx]] = [shuffled[swapIdx], shuffled[i]];
      }
    }
  }

  return shuffled;
}

/**
 * Picks smart distractors: prioritizes letters the child previously confused with the target,
 * then same-family similar letters, then level distractors — shuffled non-alphabetically.
 */
export function pickSmartDistractors(
  targetId: string,
  pool: string[],
  count: number,
  profile: ChildProfile,
  seed = Date.now()
): string[] {
  const targetStats = profile.letterStats[targetId];
  const targetDef = LETTER_BY_ID[targetId];
  const uniquePool = Array.from(new Set(pool)).filter((id) => id !== targetId && Boolean(LETTER_BY_ID[id]));

  const confusedIds = targetStats
    ? Object.entries(targetStats.confusedWith)
        .sort((a, b) => b[1] - a[1])
        .map(([id]) => id)
        .filter((id) => id !== targetId && Boolean(LETTER_BY_ID[id]))
    : [];

  const sameFamilyIds = targetDef
    ? ALL_LETTER_IDS.filter(
        (id) =>
          id !== targetId &&
          targetDef.family !== 'unique' &&
          LETTER_BY_ID[id]?.family === targetDef.family
      )
    : [];

  const orderedCandidates: string[] = [];
  const pushUnique = (id: string) => {
    if (id !== targetId && !orderedCandidates.includes(id) && LETTER_BY_ID[id]) {
      orderedCandidates.push(id);
    }
  };

  confusedIds.slice(0, 2).forEach(pushUnique);
  shuffleNonAlphabetical(sameFamilyIds, seed + 13).forEach(pushUnique);
  shuffleNonAlphabetical(uniquePool, seed + 31).forEach(pushUnique);
  shuffleNonAlphabetical(ALL_LETTER_IDS, seed + 53).forEach(pushUnique);

  return shuffleNonAlphabetical(orderedCandidates.slice(0, count), seed + 97);
}

export function getSkillPillarSummary(
  profile: ChildProfile
): Record<SkillPillar, { labelAr: string; percent: number; practicedCount: number }> {
  const labels: Record<SkillPillar, string> = {
    recognition: 'التعرف العشوائي',
    similar: 'الحروف المتشابهة',
    positional: 'أشكال الحروف',
    auditory: 'التمييز السمعي',
    wordBuilding: 'الكلمات والأصوات',
  };

  const statsList = Object.values(profile.letterStats);
  const result = {} as Record<SkillPillar, { labelAr: string; percent: number; practicedCount: number }>;

  (Object.keys(labels) as SkillPillar[]).forEach((pillar) => {
    const withPillar = statsList.filter((s) => s.contextsSeen.includes(pillar));
    const avgScore =
      withPillar.length > 0
        ? Math.round(withPillar.reduce((sum, s) => sum + s.masteryScore, 0) / withPillar.length)
        : 0;
    result[pillar] = {
      labelAr: labels[pillar],
      percent: avgScore,
      practicedCount: withPillar.length,
    };
  });

  return result;
}
