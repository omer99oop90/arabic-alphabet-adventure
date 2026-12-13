import React, { useEffect, useMemo, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import { explainDotsRule } from '../engine/educationalRules';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface LetterPart {
  id: string;
  labelAr: string;
  glyphPart: string;
  slotIndex: number;
  kind: 'body' | 'dots' | 'arm' | 'decoy';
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
      labelAr: 'جسم الحرف الأساسي',
      glyphPart: targetDef.dotlessSkeleton,
      slotIndex: 0,
      kind: 'body',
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
          glyphPart: '●'.repeat(targetDef.dotsCount),
          slotIndex: 1,
          kind: 'dots',
        }
      : {
          id: 'arm',
          labelAr: targetDef.connectsAfter ? 'ذراع الاتصال (أول الكلمة)' : 'الشكل المستقل',
          glyphPart: targetDef.forms.initial,
          slotIndex: 1,
          kind: 'arm',
        };

    const decoy: LetterPart = {
      id: 'decoy',
      labelAr: hasDots ? 'عدد نقاط خاطئ' : 'نقطة زائدة',
      glyphPart: targetDef.dotsCount === 3 ? '●' : targetDef.dotsCount === 1 ? '●●' : '●',
      slotIndex: -1,
      kind: 'decoy',
    };

    return shuffleNonAlphabetical([p1, p2, decoy], props.levelId * 53 + flow.roundIdx);
  }, [flow.roundIdx, props.levelId, targetDef]);

  useEffect(() => {
    setPlacedSlots([null, null]);
  }, [flow.roundIdx, flow.currentTargetId]);

  const handlePickPart = (part: LetterPart) => {
    if (part.slotIndex === -1) {
      setShakeId(part.id);
      flow.submitAnswer(flow.currentTargetId, false, explainDotsRule(flow.currentTargetId));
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

  const bothPlaced = Boolean(placedSlots[0] && placedSlots[1]);

  return (
    <div className="minigame-shell" data-testid="game-assemble">
      <PromptBanner
        promptTextAr={`ركب أجزاء حرف (${targetDef?.nameAr ?? ''}) لتكوينه كاملاً!`}
        targetGlyph={targetDef?.char}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-assemble">
        <SparkleBurst active={flow.celebrating} />

        <div className="assemble-stage-visual">
          <div className={`assemble-preview-circle ${bothPlaced ? 'completed' : ''}`}>
            <span className="arabic-glyph" style={{ color: targetDef?.color }}>
              {bothPlaced ? targetDef?.char : placedSlots[0] ? placedSlots[0].glyphPart : '؟'}
            </span>
          </div>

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
                  <span className="slot-placeholder">{idx === 0 ? '١. جسم الحرف' : '٢. النقاط / الاتصال'}</span>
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
