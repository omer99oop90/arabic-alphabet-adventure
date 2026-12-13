import fs from 'node:fs';
import path from 'node:path';
import { describe, expect, it } from 'vitest';
import { ACHIEVEMENTS, LEVELS, WORLDS } from '../src/data/curriculum';
import {
  computeConnectedWordForms,
  LETTERS,
  LETTER_BY_ID,
  NON_CONNECTING_LETTER_IDS,
  shuffleNonAlphabetical,
  SIMILAR_FAMILIES,
} from '../src/data/letters';
import { WORD_BY_ID, WORDS } from '../src/data/words';
import type { MiniGameType } from '../src/types/game';

describe('Arabic Alphabet Curriculum & Linguistic Accuracy', () => {
  it('defines exactly 28 Arabic letters with valid dot counts and forms', () => {
    expect(LETTERS).toHaveLength(28);
    const ids = new Set(LETTERS.map((l) => l.id));
    expect(ids.size).toBe(28);

    for (const l of LETTERS) {
      expect(l.forms.isolated.length).toBeGreaterThan(0);
      expect(l.forms.initial.length).toBeGreaterThan(0);
      expect(l.forms.medial.length).toBeGreaterThan(0);
      expect(l.forms.final.length).toBeGreaterThan(0);
      expect(WORD_BY_ID[l.sampleWordId]).toBeDefined();
      if (l.dotsCount === 0) {
        expect(l.dotPlacement).toBe('none');
      } else {
        expect(['above', 'below', 'inside']).toContain(l.dotPlacement);
      }
    }
  });

  it('accurately identifies the 6 non-connecting letters and computes positional forms', () => {
    expect(NON_CONNECTING_LETTER_IDS).toEqual(['alif', 'daal', 'dhaal', 'raa', 'zay', 'waaw']);

    const asad = computeConnectedWordForms(['alif', 'seen', 'daal']);
    expect(asad.map((x) => x.position)).toEqual(['isolated', 'initial', 'final']);

    const bayt = computeConnectedWordForms(['baa', 'yaa', 'taa']);
    expect(bayt.map((x) => x.position)).toEqual(['initial', 'medial', 'final']);

    const dar = computeConnectedWordForms(['daal', 'alif', 'raa']);
    expect(dar.map((x) => x.position)).toEqual(['isolated', 'isolated', 'isolated']);
  });

  it('covers all 9 visually similar letter families', () => {
    expect(Object.keys(SIMILAR_FAMILIES)).toHaveLength(9);
    for (const fam of Object.values(SIMILAR_FAMILIES)) {
      for (const lid of fam.letterIds) {
        expect(LETTER_BY_ID[lid]).toBeDefined();
      }
    }
  });

  it('defines 5 worlds and 50 contiguous levels (10 per world) with valid references', () => {
    expect(WORLDS).toHaveLength(5);
    expect(LEVELS).toHaveLength(50);

    for (let i = 0; i < 50; i++) {
      const lvl = LEVELS[i];
      expect(lvl.id).toBe(i + 1);
      expect(lvl.worldId).toBe(Math.floor(i / 10) + 1);
      expect(lvl.orderInWorld).toBe((i % 10) + 1);
      expect(lvl.targetLetterIds.length).toBeGreaterThan(0);
      for (const lid of lvl.targetLetterIds) {
        expect(LETTER_BY_ID[lid]).toBeDefined();
      }
      if (lvl.wordIds) {
        for (const wid of lvl.wordIds) {
          expect(WORD_BY_ID[wid]).toBeDefined();
        }
      }
    }
  });

  it('uses all 13 distinct interactive mini-game types across the 50 levels', () => {
    const allMiniGames: MiniGameType[] = [
      'catcher',
      'train',
      'balloons',
      'memory',
      'assemble',
      'dots',
      'listen',
      'search',
      'wordBuilder',
      'flying',
      'classify',
      'pictureMatch',
      'spotDifference',
    ];
    const used = new Set(LEVELS.map((l) => l.miniGame));
    for (const g of allMiniGames) {
      expect(used.has(g)).toBe(true);
    }
  });

  it('shuffles letters out of alphabetical order', () => {
    const ids = LETTERS.map((l) => l.id);
    const shuffled = shuffleNonAlphabetical(ids, 42);
    expect(shuffled).toHaveLength(28);
    expect(shuffled).not.toEqual(ids);
  });

  it('has all pre-generated Arabic voice MP3 files present on disk', () => {
    const audioRoot = path.resolve(process.cwd(), 'public', 'audio');
    for (const l of LETTERS) {
      expect(fs.existsSync(path.join(audioRoot, 'letters', `${l.id}.mp3`))).toBe(true);
      expect(fs.existsSync(path.join(audioRoot, 'phonetics', `${l.id}.mp3`))).toBe(true);
    }
    for (const w of WORDS) {
      expect(fs.existsSync(path.join(audioRoot, 'words', `${w.id}.mp3`))).toBe(true);
    }
    for (const lvl of LEVELS) {
      expect(
        fs.existsSync(path.join(audioRoot, 'instructions', `${lvl.audioInstructionKey}.mp3`))
      ).toBe(true);
    }
    expect(ACHIEVEMENTS.length).toBeGreaterThanOrEqual(12);
  });
});
