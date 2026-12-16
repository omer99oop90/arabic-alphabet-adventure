import React, { useMemo, useState } from 'react';
import { LetterPropArt } from '../art/LetterPropArt';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { buildValidatedChoiceQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const SpotDifferenceGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeIdx, setShakeIdx] = useState<number | null>(null);

  const { twinId, twinGlyph, targetGlyph, tiles } = useMemo(() => {
    const q = buildValidatedChoiceQuestion({
      targetLetterId: flow.currentTargetId,
      distractorPool: props.distractorPool,
      distractorCount: 1,
      profile: props.profile,
      seed: props.levelId * 37 + flow.roundIdx,
      position: flow.currentPosition,
      promptAr: 'اكتشف الحرف المختلف',
      audioType: 'letterName',
    });
    const twinOpt = q.options.find((o) => !o.isCorrect) ?? q.options[0];
    const targetOpt = q.options.find((o) => o.isCorrect) ?? q.options[0];

    const arr = [
      { letterId: targetOpt.letterId, glyph: targetOpt.glyph, isTarget: true },
      ...Array.from({ length: 5 }).map(() => ({
        letterId: twinOpt.letterId,
        glyph: twinOpt.glyph,
        isTarget: false,
      })),
    ];

    return {
      twinId: twinOpt.letterId,
      twinGlyph: twinOpt.glyph,
      targetGlyph: targetOpt.glyph,
      tiles: shuffleNonAlphabetical(arr, props.levelId * 59 + flow.roundIdx),
    };
  }, [flow.currentPosition, flow.currentTargetId, flow.roundIdx, props.distractorPool, props.levelId, props.profile]);

  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const twinDef = LETTER_BY_ID[twinId];
  const posSuffix = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  return (
    <div className="minigame-shell" data-testid="game-spotDifference">
      <PromptBanner
        promptTextAr={`اكتشف الحرف المختلف: (${targetDef?.nameAr ?? ''})${posSuffix} وسط (${twinDef?.nameAr ?? ''})!`}
        targetGlyph={targetGlyph}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-twins">
        <SparkleBurst active={flow.celebrating} />
        <div className="twins-grid">
          {tiles.map((tile, idx) => {
            const highlighted = flow.showStrongHint && tile.isTarget;
            return (
              <button
                key={`${flow.roundIdx}-${idx}`}
                type="button"
                data-letter-id={tile.letterId}
                className={`twin-card prop-card ${shakeIdx === idx ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                onClick={() => {
                  const ok = flow.submitAnswer(tile.letterId, tile.isTarget);
                  if (!ok) {
                    setShakeIdx(idx);
                    window.setTimeout(() => setShakeIdx(null), 420);
                  }
                }}
                aria-label={`بطاقة ${LETTER_BY_ID[tile.letterId]?.nameAr ?? ''} (${tile.glyph || twinGlyph})`}
              >
                <LetterPropArt variant="gem" color={LETTER_BY_ID[tile.letterId]?.color} size={96} />
                <span className="arabic-glyph prop-glyph" style={{ color: LETTER_BY_ID[tile.letterId]?.color }}>
                  {tile.glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
