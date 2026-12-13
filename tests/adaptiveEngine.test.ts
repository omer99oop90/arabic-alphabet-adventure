import { describe, expect, it } from 'vitest';
import { LEVEL_BY_ID } from '../src/data/curriculum';
import {
  getTopConfusionPairs,
  getWeakLetters,
  pickSmartDistractors,
  recordLetterAttempt,
  selectAdaptiveTargetsForLevel,
} from '../src/engine/adaptiveEngine';
import {
  createChildProfile,
  createDefaultSaveData,
  evaluateAndApplyLevelResult,
  hydrateSaveData,
} from '../src/engine/storage';

describe('Adaptive Educational Intelligence & Progression', () => {
  it('does not mark a letter mastered after 1 single attempt; requires multi-attempt & multi-context mastery', () => {
    let stats = createChildProfile('p1', 'سارة', 'owl').letterStats;

    stats = recordLetterAttempt(stats, {
      targetLetterId: 'thaa',
      chosenLetterId: 'thaa',
      correct: true,
      responseMs: 2200,
      skillPillar: 'recognition',
      usedHint: false,
    });
    expect(stats.thaa.status).not.toBe('mastered');

    // Practice in 2nd context (similar + auditory) across 4 total correct attempts
    for (const pillar of ['similar', 'auditory', 'positional'] as const) {
      stats = recordLetterAttempt(stats, {
        targetLetterId: 'thaa',
        chosenLetterId: 'thaa',
        correct: true,
        responseMs: 2100,
        skillPillar: pillar,
        usedHint: false,
      });
    }
    expect(stats.thaa.attempts).toBe(4);
    expect(stats.thaa.contextsSeen.length).toBe(4);
    expect(stats.thaa.status).toBe('mastered');
    expect(stats.thaa.masteryScore).toBeGreaterThanOrEqual(80);
  });

  it('tracks confused letter pairs and injects weak letters & smart distractors', () => {
    const profile = createChildProfile('p2', 'عمر', 'fox');
    // Simulate child confusing baa with taa twice
    profile.letterStats = recordLetterAttempt(profile.letterStats, {
      targetLetterId: 'baa',
      chosenLetterId: 'taa',
      correct: false,
      responseMs: 4200,
      skillPillar: 'similar',
      usedHint: false,
    });
    profile.letterStats = recordLetterAttempt(profile.letterStats, {
      targetLetterId: 'baa',
      chosenLetterId: 'taa',
      correct: false,
      responseMs: 3900,
      skillPillar: 'similar',
      usedHint: true,
    });

    const weak = getWeakLetters(profile);
    expect(weak[0]?.letterId).toBe('baa');
    expect(weak[0]?.status).toBe('needs_review');

    const pairs = getTopConfusionPairs(profile);
    expect(pairs[0]).toEqual({ targetId: 'baa', confusedWithId: 'taa', count: 2 });

    const distractors = pickSmartDistractors('baa', ['alif', 'meem', 'laam', 'taa'], 3, profile, 11);
    expect(distractors).toContain('taa');

    const level9 = LEVEL_BY_ID[9];
    const targets = selectAdaptiveTargetsForLevel(level9, profile, 99);
    expect(targets).toContain('baa');
  });

  it('unlocks levels, worlds, badges, and persists/hydrates save data accurately', () => {
    let profile = createChildProfile('p3', 'ليلى', 'butterfly');
    // Complete level 1..10 with 100% accuracy
    for (let id = 1; id <= 10; id++) {
      const outcome = evaluateAndApplyLevelResult(
        profile,
        id,
        [
          {
            targetLetterId: 'alif',
            chosenLetterId: 'alif',
            correct: true,
            responseMs: 1800,
            skillPillar: 'recognition',
            usedHint: false,
          },
          {
            targetLetterId: 'baa',
            chosenLetterId: 'baa',
            correct: true,
            responseMs: 1900,
            skillPillar: 'auditory',
            usedHint: false,
          },
        ],
        8000
      );
      expect(outcome.passed).toBe(true);
      expect(outcome.starsEarned).toBe(3);
      profile = outcome.updatedProfile;
    }

    expect(profile.levels[11].unlocked).toBe(true);
    expect(profile.unlockedWorlds).toContain(2);
    expect(profile.unlockedBadges).toContain('first_step');
    expect(profile.unlockedBadges).toContain('world_1_explorer');
    expect(profile.unlockedBadges).toContain('accuracy_hero');

    const save = createDefaultSaveData();
    save.profiles[profile.id] = profile;
    save.activeProfileId = profile.id;
    const restored = hydrateSaveData(JSON.parse(JSON.stringify(save)));
    expect(restored.profiles[profile.id].levels[11].unlocked).toBe(true);
    expect(restored.profiles[profile.id].unlockedBadges).toContain('world_1_explorer');
  });
});
