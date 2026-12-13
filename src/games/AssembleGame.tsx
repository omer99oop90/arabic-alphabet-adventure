import React, { useEffect, useMemo, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface LetterPart {
  id: string;
  labelAr: string;
  glyphPart: string;
  slotIndex: number;
}

export const AssembleGame: React.FC<MiniGameProps> = (props) => {
  const flow = useRoundFlow(props);
  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const [placedSlots, setPlacedSlots] = useState<(LetterPart | null)[]>([null, null]);
  const [shakeId, setShakeId] = useState<string | null>(null);

  const parts = useMemo<LetterPart[]>(() => {
    if (!targetDef) return [];
    const hasDots = targetDef.dotsCount > 0;
    const p1: LetterPart = {
      id: 'body',
      labelAr: 'جسم الحرف',
      glyphPart: targetDef.dotlessSkeleton,
      slotIndex: 0,
    };
    const p2: LetterPart = hasDots
      ? {
          id: 'dots',
          labelAr:
            targetDef.dotsCount === 1
              ? 'نقطة واحدة'
              : targetDef.dotsCount === 2
                ? 'نقطتان'
                : '٣ نقاط',
          glyphPart: '•'.repeat(targetDef.dotsCount),
          slotIndex: 1,
        }
      : {
          id: 'arm',
          labelAr: targetDef.connectsAfter ? 'ذراع الاتصال' : 'شكل منفرد',
          glyphPart: targetDef.forms.initial,
          slotIndex: 1,
        };

    const decoy: LetterPart = {
      id: 'decoy',
      labelAr: 'جزء مختلف',
      glyphPart: targetDef.dotsCount === 3 ? '•' : '•••',
      slotIndex: -1,
    };

    return shuffleNonAlphabetical([p1, p2, decoy], props.levelId * 53 + flow.roundIdx);
  }, [flow.roundIdx, props.levelId, targetDef]);

  useEffect(() => {
    setPlacedSlots([null, null]);
  }, [flow.roundIdx, flow.currentTargetId]);

  const handlePickPart = (part: LetterPart) => {
    if (part.slotIndex === -1) {
      setShakeId(part.id);
      flow.submitAnswer('wrong_part', false);
      window.setTimeout(() => setShakeId(null), 420);
      return;
    }

    audioManager.playSfx('drop');
    const next = [...placedSlots];
    next[part.slotIndex] = part;
    setPlacedSlots(next);

    if (next[0] && next[1]) {
      flow.submitAnswer(flow.currentTargetId, true);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-assemble">
      <PromptBanner
        promptTextAr={`ركب أجزاء حرف (${targetDef?.nameAr ?? ''}) في اللوحة!`}
        targetGlyph={targetDef?.char}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-assemble">
        <SparkleBurst active={flow.celebrating} />

        <div className="assemble-blueprint">
          <div className="blueprint-ghost arabic-glyph">{targetDef?.char}</div>
          <div className="blueprint-slots">
            {[0, 1].map((idx) => (
              <div
                key={idx}
                className={`assemble-slot ${placedSlots[idx] ? 'filled' : ''}`}
                data-testid={`assemble-slot-${idx}`}
              >
                {placedSlots[idx] ? (
                  <span className="arabic-glyph">{placedSlots[idx]?.glyphPart}</span>
                ) : (
                  <span className="slot-placeholder">{idx === 0 ? '١. الجسم' : '٢. الإكمال'}</span>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="parts-tray">
          {parts.map((part) => {
            const alreadyPlaced = placedSlots.some((p) => p?.id === part.id);
            const highlighted = flow.showStrongHint && part.slotIndex !== -1 && !alreadyPlaced;
            return (
              <button
                key={part.id}
                type="button"
                disabled={alreadyPlaced}
                data-part-id={part.id}
                className={`part-card ${alreadyPlaced ? 'used' : ''} ${shakeId === part.id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                onClick={() => handlePickPart(part)}
              >
                <span className="part-glyph arabic-glyph">{part.glyphPart}</span>
                <span className="part-label">{part.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
