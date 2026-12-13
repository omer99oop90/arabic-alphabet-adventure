import React, { useMemo, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import type { ChildProfile } from '../types/game';
import { getDisplayGlyph, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const SpotDifferenceGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);

  const { twinId, tiles } = useMemo(() => {
    const distractors = pickSmartDistractors(
      flow.currentTargetId,
      props.distractorPool,
      1,
      props.profile,
      props.levelId * 37 + flow.roundIdx
    );
    const twin = distractors[0] ?? 'baa';
    const arr = [flow.currentTargetId, twin, twin, twin, twin, twin];
    return {
      twinId: twin,
      tiles: shuffleNonAlphabetical(arr, props.levelId * 59 + flow.roundIdx),
    };
  }, [flow.currentTargetId, flow.roundIdx, props.distractorPool, props.levelId, props.profile]);

  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const twinDef = LETTER_BY_ID[twinId];

  return (
    <div className="minigame-shell" data-testid="game-spotDifference">
      <PromptBanner
        promptTextAr={`اكتشف الحرف المختلف (${targetDef?.nameAr ?? ''}) وسط حروف (${twinDef?.nameAr ?? ''})!`}
        targetGlyph={getDisplayGlyph(flow.currentTargetId, flow.currentPosition)}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-twins">
        <SparkleBurst active={flow.celebrating} />
        <div className="twins-grid">
          {tiles.map((letterId, idx) => {
            const isTarget = letterId === flow.currentTargetId;
            const highlighted = flow.showStrongHint && isTarget;
            return (
              <button
                key={`${flow.roundIdx}-${idx}`}
                type="button"
                data-letter-id={letterId}
                className={`twin-card ${shakeIdx === idx ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                onClick={() => {
                  const ok = flow.submitAnswer(letterId);
                  if (!ok) {
                    setShakeIdx(idx);
                    window.setTimeout(() => setShakeIdx(null), 420);
                  }
                }}
                aria-label={`بطاقة ${LETTER_BY_ID[letterId]?.nameAr ?? ''}`}
              >
                <span className="arabic-glyph" style={{ color: LETTER_BY_ID[letterId]?.color }}>
                  {getDisplayGlyph(letterId, flow.currentPosition)}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
