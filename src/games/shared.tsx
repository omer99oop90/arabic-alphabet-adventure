import React from 'react';
import { LETTER_BY_ID } from '../data/letters';
import type { LetterPosition, SkillPillar } from '../types/game';

export interface MiniGameProps {
  levelId: number;
  targets: string[];
  distractorPool: string[];
  skillPillar: SkillPillar;
  positionsToTest?: LetterPosition[];
  wordIds?: string[];
  gentleHints: boolean;
  onRoundRecorded: (result: {
    targetLetterId: string;
    chosenLetterId?: string;
    correct: boolean;
    responseMs: number;
    skillPillar: SkillPillar;
    usedHint: boolean;
  }) => void;
  onRoundProgress?: (completedCount: number, totalCount: number) => void;
  onAllRoundsDone: () => void;
  onSpeakPrompt: (letterId: string, wordId?: string) => void;
}

export const POSITION_LABELS_AR: Record<LetterPosition, string> = {
  isolated: 'منفرداً',
  initial: 'أول الكلمة',
  medial: 'وسط الكلمة',
  final: 'آخر الكلمة',
};

export function getDisplayGlyph(letterId: string, position?: LetterPosition): string {
  const def = LETTER_BY_ID[letterId];
  if (!def) return '';
  if (!position) return def.char;
  return def.forms[position] ?? def.char;
}

export const SparkleBurst: React.FC<{ active: boolean }> = ({ active }) => {
  if (!active) return null;
  return (
    <div className="sparkle-burst" aria-hidden="true">
      {Array.from({ length: 12 }).map((_, i) => (
        <span
          key={i}
          className="sparkle-dot"
          style={{
            ['--angle' as string]: `${i * 30}deg`,
            ['--color' as string]: ['#FBBF24', '#38BDF8', '#EC4899', '#22C55E', '#A855F7'][i % 5],
          }}
        />
      ))}
    </div>
  );
};

export const PromptBanner: React.FC<{
  promptTextAr: string;
  targetGlyph?: string;
  showGlyph: boolean;
  onReplayAudio: () => void;
  hintTextAr?: string | null;
  feedbackTone?: 'hint' | 'success' | null;
}> = ({ promptTextAr, targetGlyph, showGlyph, onReplayAudio, hintTextAr, feedbackTone = 'hint' }) => (
  <div className="prompt-banner">
    <button
      type="button"
      className="btn-audio-pulse"
      onClick={onReplayAudio}
      aria-label="استمع مرة أخرى"
      data-testid="btn-replay-prompt-audio"
    >
      <svg width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
        <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
        <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
      </svg>
      <span>استمع</span>
    </button>

    <div className="prompt-center">
      <div className="prompt-text">{promptTextAr}</div>
      {hintTextAr && (
        <div className={`hint-pill ${feedbackTone === 'success' ? 'hint-pill-success' : ''}`}>
          {hintTextAr}
        </div>
      )}
    </div>

    {showGlyph && targetGlyph ? (
      <div className="target-glyph-badge" aria-label={`الحرف المطلوب ${targetGlyph}`}>
        <span className="arabic-glyph">{targetGlyph}</span>
      </div>
    ) : (
      <div className="target-glyph-mystery" aria-label="اختر بالسماع">
        <span>؟</span>
      </div>
    )}
  </div>
);
