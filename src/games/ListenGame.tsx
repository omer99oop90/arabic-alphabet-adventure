import React, { useMemo, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import type { ChildProfile } from '../types/game';
import { getDisplayGlyph, POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const ListenGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeId, setShakeId] = useState<string | null>(null);

  const options = useMemo(() => {
    const distractors = pickSmartDistractors(
      flow.currentTargetId,
      props.distractorPool,
      5,
      props.profile,
      props.levelId * 41 + flow.roundIdx
    );
    return shuffleNonAlphabetical([flow.currentTargetId, ...distractors], props.levelId * 71 + flow.roundIdx);
  }, [flow.currentTargetId, flow.roundIdx, props.distractorPool, props.levelId, props.profile]);

  const posHint = flow.currentPosition
    ? `اختر شكل الحرف (${POSITION_LABELS_AR[flow.currentPosition]}) عند سماعه`
    : 'استمع جيداً لصوت الحرف ثم اختر الصدفة الصحيحة!';

  return (
    <div className="minigame-shell" data-testid="game-listen">
      <PromptBanner
        promptTextAr={posHint}
        showGlyph={false}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-shells">
        <SparkleBurst active={flow.celebrating} />
        <div className="listen-big-speaker">
          <button
            type="button"
            className="speaker-orb"
            onClick={flow.replayPrompt}
            aria-label="تشغيل صوت الحرف"
          >
            <svg width="46" height="46" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>اضغط للسماع</span>
          </button>
        </div>

        <div className="shells-grid">
          {options.map((id) => {
            const def = LETTER_BY_ID[id];
            const glyph = getDisplayGlyph(id, flow.currentPosition);
            const highlighted = flow.showStrongHint && id === flow.currentTargetId;
            return (
              <button
                key={id}
                type="button"
                data-letter-id={id}
                className={`shell-card ${shakeId === id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                onClick={() => {
                  const ok = flow.submitAnswer(id);
                  if (!ok) {
                    setShakeId(id);
                    window.setTimeout(() => setShakeId(null), 450);
                  }
                }}
                aria-label={`صدفة حرف ${def?.nameAr ?? id}`}
              >
                <span className="arabic-glyph" style={{ color: def?.color }}>
                  {glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
