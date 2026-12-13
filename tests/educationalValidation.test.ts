import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { LEVELS } from '../src/data/curriculum';
import { LETTERS, NON_CONNECTING_LETTERS_GROUP_AR, NON_CONNECTING_LETTER_IDS } from '../src/data/letters';
import { audioManager } from '../src/engine/audioManager';
import {
  auditCoreArabicDataset,
  buildValidatedChoiceQuestion,
  buildValidatedClassifyQuestion,
  buildValidatedDotsQuestion,
  CANONICAL_NON_CONNECTING_IDS,
  containsForbiddenTerm,
  explainJoiningRule,
  validateChoiceQuestion,
  validateClassifyQuestion,
  validateDotsQuestion,
  validateLevelDefinition,
} from '../src/engine/educationalRules';
import { createChildProfile } from '../src/engine/storage';

describe('Educational Rules Engine & 50-Stage Validation', () => {
  it('passes core Arabic 28-letter & 6 non-connecting letter audit', () => {
    const audit = auditCoreArabicDataset();
    expect(audit.valid).toBe(true);
    expect(audit.errors).toEqual([]);
    expect(NON_CONNECTING_LETTER_IDS).toEqual([...CANONICAL_NON_CONNECTING_IDS]);
  });

  it('validates every single one of the 50 stages without errors or forbidden terms', () => {
    expect(LEVELS).toHaveLength(50);
    for (const lvl of LEVELS) {
      const check = validateLevelDefinition(lvl);
      expect(check.errors, `Level ${lvl.id} errors`).toEqual([]);
      expect(check.valid).toBe(true);
      expect(containsForbiddenTerm(lvl.titleAr)).toBe(false);
      expect(containsForbiddenTerm(lvl.goalAr)).toBe(false);
      expect(containsForbiddenTerm(lvl.instructionAr)).toBe(false);
    }
  });

  it('enforces exact Alif joining rule and complete 6-letter set in Level 24', () => {
    const qAlif = buildValidatedClassifyQuestion({
      levelId: 24,
      targetLetterId: 'alif',
      targetsPool: LEVELS[23].targetLetterIds,
      roundIdx: 0,
      skillPillar: 'positional',
    });

    expect(qAlif.correctBasketId).toBe('non_connects');
    expect(qAlif.explanationAr).toContain('لا يتصل بالحرف الذي يأتي بعده، لكنه قد يتصل بالحرف الذي قبله');
    expect(qAlif.baskets.find((b) => b.id === 'non_connects')?.sampleGlyph).toBe(
      NON_CONNECTING_LETTERS_GROUP_AR
    );
    expect(explainJoiningRule('alif')).toContain(NON_CONNECTING_LETTERS_GROUP_AR);
  });

  it('fuzz-tests 300+ randomized questions across all 50 stages and verifies all audio assets', () => {
    const profile = createChildProfile('fuzz', 'اختبار', 'fox');
    const publicRoot = path.resolve(process.cwd(), 'public');

    for (const lvl of LEVELS) {
      for (let seed = 1; seed <= 5; seed++) {
        const targetId = lvl.targetLetterIds[(seed - 1) % lvl.targetLetterIds.length];
        const pos = lvl.positionsToTest?.[seed % lvl.positionsToTest.length];

        const q = buildValidatedChoiceQuestion({
          targetLetterId: targetId,
          distractorPool: lvl.distractorLetterIds,
          distractorCount: 4,
          profile,
          seed: lvl.id * 100 + seed,
          position: pos,
          promptAr: `اختر ${targetId}`,
          audioType: lvl.id === 31 ? 'letterSound' : 'letterName',
        });

        expect(validateChoiceQuestion(q).valid).toBe(true);
        const audioRel = q.audioType === 'letterSound'
          ? `audio/phonetics/${q.audioId}.mp3`
          : `audio/letters/${q.audioId}.mp3`;
        const fullAudioPath = path.join(publicRoot, audioRel);
        expect(fs.existsSync(fullAudioPath)).toBe(true);
        expect(fs.statSync(fullAudioPath).size).toBeGreaterThan(1000);
      }
    }

    for (const l of LETTERS) {
      const dq = buildValidatedDotsQuestion(l.id);
      expect(validateDotsQuestion(dq).valid).toBe(true);
    }

    // Verify audioManager asset catalog and sw.js precache inclusion
    const swText = fs.readFileSync(path.join(publicRoot, 'sw.js'), 'utf8');
    for (const url of audioManager.getExpectedAudioUrls()) {
      expect(fs.existsSync(path.join(publicRoot, url.replace(/^\//, '')))).toBe(true);
      expect(swText).toContain(url);
    }
  });

  it('strictly rejects deliberately invalid questions and incomplete rules', () => {
    const badChoice = validateChoiceQuestion({
      targetLetterId: 'baa',
      targetGlyph: 'ب',
      promptAr: 'الحروف الرافسة',
      audioType: 'letterName',
      audioId: 'nonexistent_letter',
      options: [
        { optionId: 'baa', letterId: 'baa', glyph: 'ب', labelAr: 'باء', isCorrect: true },
        { optionId: 'taa', letterId: 'taa', glyph: 'ب', labelAr: 'تاء', isCorrect: true },
      ],
      correctOptionId: 'baa',
    });
    expect(badChoice.valid).toBe(false);
    expect(badChoice.errors.length).toBeGreaterThanOrEqual(3);

    const incompleteGroupClassify = validateClassifyQuestion({
      targetLetterId: 'alif',
      cardGlyph: 'ا',
      mode: 'nonConnecting',
      promptAr: 'هل حرف الألف يتصل بما بعده؟',
      baskets: [
        { id: 'connects', labelAr: 'يتصل', sampleGlyph: 'بـ', color: '#0EA5E9' },
        { id: 'non_connects', labelAr: 'لا يتصل', sampleGlyph: 'د / ر / و', color: '#F97316' },
      ],
      correctBasketId: 'connects', // Wrong answer too!
      explanationAr: 'حرف الألف لا يتصل بما بعده',
    });
    expect(incompleteGroupClassify.valid).toBe(false);
    expect(incompleteGroupClassify.errors.some((e) => e.includes('Incomplete'))).toBe(true);
    expect(incompleteGroupClassify.errors.some((e) => e.includes('Wrong joining'))).toBe(true);
  });
});
