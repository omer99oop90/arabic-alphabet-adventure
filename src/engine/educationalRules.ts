import {
  ALL_LETTER_IDS,
  computeConnectedWordForms,
  LETTERS,
  LETTER_BY_ID,
  NON_CONNECTING_LETTERS_GROUP_AR,
  NON_CONNECTING_LETTER_IDS,
  shuffleNonAlphabetical,
} from '../data/letters';
import { WORD_BY_ID, WORDS } from '../data/words';
import type { ChildProfile, LetterPosition, LevelDef } from '../types/game';
import { pickSmartDistractors } from './adaptiveEngine';

export const CANONICAL_NON_CONNECTING_IDS = ['alif', 'daal', 'dhaal', 'raa', 'zay', 'waaw'] as const;
export const FORBIDDEN_TERMINOLOGY = ['رافس', 'رافسة', 'الرافسة'] as const;

export interface ValidationResult {
  valid: boolean;
  errors: string[];
}

export interface ChoiceOption {
  optionId: string;
  letterId: string;
  glyph: string;
  labelAr: string;
  isCorrect: boolean;
}

export interface ValidatedChoiceQuestion {
  targetLetterId: string;
  targetGlyph: string;
  position?: LetterPosition;
  wordId?: string;
  promptAr: string;
  audioType: 'letterName' | 'letterSound' | 'word';
  audioId: string;
  options: ChoiceOption[];
  correctOptionId: string;
}

export interface ValidatedClassifyQuestion {
  targetLetterId: string;
  cardGlyph: string;
  mode: 'nonConnecting' | 'position' | 'letterFamily';
  promptAr: string;
  baskets: {
    id: string;
    labelAr: string;
    sampleGlyph: string;
    color: string;
  }[];
  correctBasketId: string;
  explanationAr: string;
}

export interface ValidatedDotsQuestion {
  targetLetterId: string;
  skeletonGlyph: string;
  expectedAbove: number;
  expectedInside: number;
  expectedBelow: number;
  promptAr: string;
  explanationAr: string;
}

export function containsForbiddenTerm(text: string): boolean {
  return FORBIDDEN_TERMINOLOGY.some((term) => text.includes(term));
}

export function explainDotsRule(letterId: string): string {
  const def = LETTER_BY_ID[letterId];
  if (!def) return '';
  if (def.dotsCount === 0) {
    return `حرف ${def.nameAr} (${def.char}) بلا نقاط.`;
  }
  const countWord =
    def.dotsCount === 1 ? 'نقطة واحدة' : def.dotsCount === 2 ? 'نقطتان' : '٣ نقاط';
  const placeWord =
    def.dotPlacement === 'below'
      ? 'تحته'
      : def.dotPlacement === 'inside'
        ? 'بداخله'
        : 'فوقه';
  return `حرف ${def.nameAr} (${def.char}) له ${countWord} ${placeWord}.`;
}

export function explainJoiningRule(letterId: string): string {
  const def = LETTER_BY_ID[letterId];
  if (!def) return '';
  if (!def.connectsAfter) {
    return `حرف ${def.nameAr} (${def.char}) من الحروف الستة التي لا تتصل بما بعدها (${NON_CONNECTING_LETTERS_GROUP_AR}): لا يتصل بالحرف الذي يأتي بعده، لكنه قد يتصل بالحرف الذي قبله.`;
  }
  return `حرف ${def.nameAr} (${def.char}) يتصل بالحرف الذي قبله وبالحرف الذي يأتي بعده في الكلمة.`;
}

export function explainLetterMistake(
  targetId: string,
  chosenId: string,
  mode: 'general' | 'joining' | 'positional' = 'general',
  position?: LetterPosition
): string {
  const target = LETTER_BY_ID[targetId];
  const chosen = LETTER_BY_ID[chosenId];

  if (!target) return '';
  if (mode === 'joining') {
    return explainJoiningRule(targetId);
  }
  if (!chosen || chosenId === targetId) {
    return explainDotsRule(targetId);
  }
  if (mode === 'positional' && position) {
    const posNames: Record<LetterPosition, string> = {
      isolated: 'منفرداً',
      initial: 'أول الكلمة',
      medial: 'وسط الكلمة',
      final: 'آخر الكلمة',
    };
    return `اخترت حرف ${chosen.nameAr} (${chosen.forms[position]})، والمطلوب حرف ${target.nameAr} في ${posNames[position]} (${target.forms[position]}).`;
  }

  return `اخترت حرف ${chosen.nameAr} (${chosen.char})، والمطلوب ${explainDotsRule(targetId)}`;
}

export function validateChoiceQuestion(q: ValidatedChoiceQuestion): ValidationResult {
  const errors: string[] = [];

  if (!LETTER_BY_ID[q.targetLetterId]) {
    errors.push(`Invalid targetLetterId: ${q.targetLetterId}`);
  }
  if (containsForbiddenTerm(q.promptAr)) {
    errors.push(`Forbidden terminology in prompt: ${q.promptAr}`);
  }
  if (q.audioType === 'word' && !WORD_BY_ID[q.audioId]) {
    errors.push(`Missing word audio asset for ${q.audioId}`);
  }
  if ((q.audioType === 'letterName' || q.audioType === 'letterSound') && !LETTER_BY_ID[q.audioId]) {
    errors.push(`Missing letter audio asset for ${q.audioId}`);
  }

  const correctOptions = q.options.filter((o) => o.isCorrect);
  if (correctOptions.length !== 1) {
    errors.push(`Expected exactly 1 correct option, got ${correctOptions.length}`);
  }
  if (!q.options.some((o) => o.optionId === q.correctOptionId && o.isCorrect)) {
    errors.push(`correctOptionId ${q.correctOptionId} missing from options`);
  }
  if (q.options.length < 2) {
    errors.push(`Need at least 2 options, got ${q.options.length}`);
  }

  // Ensure displayed option glyphs are unique so no ambiguous duplicate choices exist
  const glyphs = new Set<string>();
  const letterIds = new Set<string>();
  for (const opt of q.options) {
    if (!LETTER_BY_ID[opt.letterId]) {
      errors.push(`Invalid option letterId: ${opt.letterId}`);
    }
    if (glyphs.has(opt.glyph)) {
      errors.push(`Duplicate displayed glyph in options: ${opt.glyph}`);
    }
    glyphs.add(opt.glyph);
    if (letterIds.has(opt.letterId)) {
      errors.push(`Duplicate letterId in options: ${opt.letterId}`);
    }
    letterIds.add(opt.letterId);
  }

  return { valid: errors.length === 0, errors };
}

export function validateClassifyQuestion(q: ValidatedClassifyQuestion): ValidationResult {
  const errors: string[] = [];
  if (!LETTER_BY_ID[q.targetLetterId]) {
    errors.push(`Invalid targetLetterId: ${q.targetLetterId}`);
  }
  if (containsForbiddenTerm(q.promptAr) || containsForbiddenTerm(q.explanationAr)) {
    errors.push('Forbidden terminology in classify question');
  }
  for (const b of q.baskets) {
    if (containsForbiddenTerm(b.labelAr)) {
      errors.push(`Forbidden terminology in basket label: ${b.labelAr}`);
    }
  }
  if (q.mode === 'nonConnecting') {
    const nonConnBasket = q.baskets.find((b) => b.id === 'non_connects');
    if (!nonConnBasket) {
      errors.push('Missing non_connects basket');
    } else if (nonConnBasket.sampleGlyph !== NON_CONNECTING_LETTERS_GROUP_AR) {
      errors.push(`Incomplete non-connecting group display: ${nonConnBasket.sampleGlyph}`);
    }
    const expected = LETTER_BY_ID[q.targetLetterId]?.connectsAfter ? 'connects' : 'non_connects';
    if (q.correctBasketId !== expected) {
      errors.push(`Wrong joining answer for ${q.targetLetterId}: got ${q.correctBasketId}, expected ${expected}`);
    }
  }
  if (!q.baskets.some((b) => b.id === q.correctBasketId)) {
    errors.push(`correctBasketId ${q.correctBasketId} missing from baskets`);
  }
  return { valid: errors.length === 0, errors };
}

export function validateDotsQuestion(q: ValidatedDotsQuestion): ValidationResult {
  const errors: string[] = [];
  const def = LETTER_BY_ID[q.targetLetterId];
  if (!def) {
    errors.push(`Invalid targetLetterId: ${q.targetLetterId}`);
    return { valid: false, errors };
  }
  const total = q.expectedAbove + q.expectedInside + q.expectedBelow;
  if (total !== def.dotsCount) {
    errors.push(`Dot total mismatch for ${q.targetLetterId}: ${total} !== ${def.dotsCount}`);
  }
  if (def.dotPlacement === 'above' && q.expectedAbove !== def.dotsCount) {
    errors.push(`Above dot count mismatch for ${q.targetLetterId}`);
  }
  if (def.dotPlacement === 'below' && q.expectedBelow !== def.dotsCount) {
    errors.push(`Below dot count mismatch for ${q.targetLetterId}`);
  }
  if (def.dotPlacement === 'inside' && q.expectedInside !== def.dotsCount) {
    errors.push(`Inside dot count mismatch for ${q.targetLetterId}`);
  }
  return { valid: errors.length === 0, errors };
}

export function buildValidatedChoiceQuestion(params: {
  targetLetterId: string;
  distractorPool: string[];
  distractorCount: number;
  profile: ChildProfile;
  seed: number;
  position?: LetterPosition;
  wordId?: string;
  promptAr: string;
  audioType: 'letterName' | 'letterSound' | 'word';
}): ValidatedChoiceQuestion {
  const { targetLetterId, distractorPool, distractorCount, profile, seed, position, wordId, promptAr, audioType } = params;
  const targetDef = LETTER_BY_ID[targetLetterId] ?? LETTERS[0];
  const targetGlyph = position ? targetDef.forms[position] : targetDef.char;

  const rawDistractors = pickSmartDistractors(
    targetDef.id,
    distractorPool,
    distractorCount + 4,
    profile,
    seed
  );

  const usedGlyphs = new Set<string>([targetGlyph]);
  const chosenDistractors: string[] = [];
  for (const dId of rawDistractors) {
    if (chosenDistractors.length >= distractorCount) break;
    const def = LETTER_BY_ID[dId];
    if (!def) continue;
    const g = position ? def.forms[position] : def.char;
    if (!usedGlyphs.has(g)) {
      usedGlyphs.add(g);
      chosenDistractors.push(dId);
    }
  }

  const options: ChoiceOption[] = shuffleNonAlphabetical(
    [targetDef.id, ...chosenDistractors],
    seed + 37
  ).map((lid) => {
    const d = LETTER_BY_ID[lid];
    return {
      optionId: lid,
      letterId: lid,
      glyph: position ? d.forms[position] : d.char,
      labelAr: d.nameAr,
      isCorrect: lid === targetDef.id,
    };
  });

  const q: ValidatedChoiceQuestion = {
    targetLetterId: targetDef.id,
    targetGlyph,
    position,
    wordId,
    promptAr,
    audioType,
    audioId: audioType === 'word' && wordId ? wordId : targetDef.id,
    options,
    correctOptionId: targetDef.id,
  };

  const check = validateChoiceQuestion(q);
  if (!check.valid) {
    throw new Error(`Invalid generated choice question: ${check.errors.join('; ')}`);
  }
  return q;
}

export function buildValidatedClassifyQuestion(params: {
  levelId: number;
  targetLetterId: string;
  targetsPool: string[];
  roundIdx: number;
  positionsToTest?: LetterPosition[];
  skillPillar: string;
}): ValidatedClassifyQuestion {
  const { levelId, targetLetterId, targetsPool, roundIdx, positionsToTest, skillPillar } = params;
  const def = LETTER_BY_ID[targetLetterId] ?? LETTERS[0];

  let q: ValidatedClassifyQuestion;
  if (levelId === 24) {
    const connects = def.connectsAfter;
    q = {
      targetLetterId: def.id,
      cardGlyph: def.char,
      mode: 'nonConnecting',
      promptAr: `هل حرف (${def.nameAr}) يتصل بالحرف الذي يأتي بعده؟`,
      baskets: [
        {
          id: 'connects',
          labelAr: 'نعم — يتصل بما بعده',
          sampleGlyph: 'بـ / سـ / مـ',
          color: '#0EA5E9',
        },
        {
          id: 'non_connects',
          labelAr: 'لا — من الحروف الستة التي لا تتصل بما بعدها',
          sampleGlyph: NON_CONNECTING_LETTERS_GROUP_AR,
          color: '#F97316',
        },
      ],
      correctBasketId: connects ? 'connects' : 'non_connects',
      explanationAr: explainJoiningRule(def.id),
    };
  } else if (skillPillar === 'positional' && positionsToTest && positionsToTest.length >= 2) {
    const posNames: Record<LetterPosition, string> = {
      isolated: 'منفرداً',
      initial: 'أول الكلمة',
      medial: 'وسط الكلمة',
      final: 'آخر الكلمة',
    };
    const chosenPos = positionsToTest[roundIdx % positionsToTest.length];
    q = {
      targetLetterId: def.id,
      cardGlyph: def.forms[chosenPos],
      mode: 'position',
      promptAr: `ما موضع شكل حرف (${def.nameAr}) الظاهر أمامك في الكلمة؟`,
      baskets: positionsToTest.map((pos, idx) => ({
        id: pos,
        labelAr: posNames[pos],
        sampleGlyph: def.forms[pos],
        color: ['#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B'][idx % 4],
      })),
      correctBasketId: chosenPos,
      explanationAr: `الشكل (${def.forms[chosenPos]}) هو شكل حرف ${def.nameAr} في ${posNames[chosenPos]}.`,
    };
  } else {
    const pool = Array.from(new Set(targetsPool)).filter((id) => Boolean(LETTER_BY_ID[id]));
    const others = shuffleNonAlphabetical(
      pool.filter((id) => id !== def.id),
      levelId * 19 + roundIdx
    ).slice(0, 2);
    const basketIds = shuffleNonAlphabetical([def.id, ...others], levelId * 43 + roundIdx);
    q = {
      targetLetterId: def.id,
      cardGlyph: def.char,
      mode: 'letterFamily',
      promptAr: `ضع حرف (${def.nameAr}) في الصندوق المطابق له!`,
      baskets: basketIds.map((id, idx) => ({
        id,
        labelAr: LETTER_BY_ID[id].nameAr,
        sampleGlyph: LETTER_BY_ID[id].char,
        color: ['#10B981', '#0EA5E9', '#F59E0B'][idx % 3],
      })),
      correctBasketId: def.id,
      explanationAr: explainDotsRule(def.id),
    };
  }

  const check = validateClassifyQuestion(q);
  if (!check.valid) {
    throw new Error(`Invalid classify question: ${check.errors.join('; ')}`);
  }
  return q;
}

export function buildValidatedDotsQuestion(targetLetterId: string): ValidatedDotsQuestion {
  const def = LETTER_BY_ID[targetLetterId] ?? LETTERS[0];
  const q: ValidatedDotsQuestion = {
    targetLetterId: def.id,
    skeletonGlyph: def.dotlessSkeleton,
    expectedAbove: def.dotPlacement === 'above' ? def.dotsCount : 0,
    expectedInside: def.dotPlacement === 'inside' ? def.dotsCount : 0,
    expectedBelow: def.dotPlacement === 'below' ? def.dotsCount : 0,
    promptAr: `ضع النقاط الصحيحة لحرف: ${def.nameAr}`,
    explanationAr: explainDotsRule(def.id),
  };
  const check = validateDotsQuestion(q);
  if (!check.valid) {
    throw new Error(`Invalid dots question: ${check.errors.join('; ')}`);
  }
  return q;
}

export function validateLevelDefinition(level: LevelDef): ValidationResult {
  const errors: string[] = [];

  if (containsForbiddenTerm(level.titleAr)) errors.push(`Forbidden term in title: ${level.titleAr}`);
  if (containsForbiddenTerm(level.goalAr)) errors.push(`Forbidden term in goal: ${level.goalAr}`);
  if (containsForbiddenTerm(level.instructionAr)) errors.push(`Forbidden term in instruction: ${level.instructionAr}`);

  for (const lid of level.targetLetterIds) {
    if (!LETTER_BY_ID[lid]) errors.push(`Unknown target letter ${lid}`);
  }
  for (const lid of level.distractorLetterIds) {
    if (!LETTER_BY_ID[lid]) errors.push(`Unknown distractor letter ${lid}`);
  }

  if (level.id === 24) {
    for (const nc of CANONICAL_NON_CONNECTING_IDS) {
      if (!level.targetLetterIds.includes(nc)) {
        errors.push(`Level 24 missing non-connecting letter ${nc}`);
      }
    }
  }

  if (level.wordIds) {
    for (const wid of level.wordIds) {
      const w = WORD_BY_ID[wid];
      if (!w) {
        errors.push(`Unknown wordId ${wid}`);
        continue;
      }
      if ((level.miniGame === 'wordBuilder' || level.miniGame === 'train') && !w.builderSafe) {
        errors.push(`Word ${wid} is not builderSafe for ${level.miniGame} in level ${level.id}`);
      }
      if (w.letters.length !== w.displayChars.length) {
        errors.push(`Word ${wid} letters/displayChars length mismatch`);
      }
      const computed = computeConnectedWordForms(w.letters);
      if (computed.length !== w.letters.length) {
        errors.push(`Word ${wid} connected forms mismatch`);
      }
    }
  }

  if (level.miniGame === 'pictureMatch' && level.wordIds) {
    if (level.wordIds.length < level.roundCount) {
      errors.push(`Level ${level.id} pictureMatch has fewer words (${level.wordIds.length}) than roundCount (${level.roundCount})`);
    }
  }

  return { valid: errors.length === 0, errors };
}

export function auditCoreArabicDataset(): ValidationResult {
  const errors: string[] = [];
  if (LETTERS.length !== 28) errors.push(`Expected 28 letters, got ${LETTERS.length}`);
  if (ALL_LETTER_IDS.length !== 28) errors.push(`Expected 28 letter IDs`);
  if (
    NON_CONNECTING_LETTER_IDS.length !== 6 ||
    CANONICAL_NON_CONNECTING_IDS.some((id) => !NON_CONNECTING_LETTER_IDS.includes(id))
  ) {
    errors.push(`Non-connecting letters mismatch: ${NON_CONNECTING_LETTER_IDS.join(',')}`);
  }
  for (const w of WORDS) {
    if (!LETTER_BY_ID[w.letters[0]]) {
      errors.push(`Word ${w.id} has invalid starting letter`);
    }
  }
  return { valid: errors.length === 0, errors };
}
