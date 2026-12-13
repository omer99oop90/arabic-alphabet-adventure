import React, { useEffect, useMemo, useState } from 'react';
import { LETTER_BY_ID } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import { buildValidatedDotsQuestion } from '../engine/educationalRules';
import type { DotPlacement } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const DotsGame: React.FC<MiniGameProps> = (props) => {
  const flow = useRoundFlow(props);
  const targetDef = LETTER_BY_ID[flow.currentTargetId];

  const question = useMemo(
    () => buildValidatedDotsQuestion(flow.currentTargetId),
    [flow.currentTargetId]
  );

  const [placedAbove, setPlacedAbove] = useState(0);
  const [placedInside, setPlacedInside] = useState(0);
  const [placedBelow, setPlacedBelow] = useState(0);

  useEffect(() => {
    setPlacedAbove(0);
    setPlacedInside(0);
    setPlacedBelow(0);
  }, [flow.roundIdx, flow.currentTargetId]);

  const placeDot = (zone: Exclude<DotPlacement, 'none'>) => {
    audioManager.playSfx('pop');
    if (zone === 'above') setPlacedAbove((c) => (c + 1) % 4);
    if (zone === 'inside') setPlacedInside((c) => (c + 1) % 4);
    if (zone === 'below') setPlacedBelow((c) => (c + 1) % 4);
  };

  const resetDots = () => {
    audioManager.playSfx('click');
    setPlacedAbove(0);
    setPlacedInside(0);
    setPlacedBelow(0);
  };

  const checkSolution = () => {
    const ok =
      placedAbove === question.expectedAbove &&
      placedInside === question.expectedInside &&
      placedBelow === question.expectedBelow;

    if (ok) {
      flow.submitAnswer(flow.currentTargetId, true);
    } else {
      flow.submitAnswer(flow.currentTargetId, false, question.explanationAr);
    }
  };

  const checkNoDots = () => {
    const ok =
      question.expectedAbove === 0 &&
      question.expectedInside === 0 &&
      question.expectedBelow === 0;
    if (ok) {
      flow.submitAnswer(flow.currentTargetId, true);
    } else {
      flow.submitAnswer(flow.currentTargetId, false, question.explanationAr);
    }
  };

  const renderDotsRow = (count: number) => (
    <div className="dots-visual-row">
      {Array.from({ length: count }).map((_, i) => (
        <span key={i} className="ink-dot" />
      ))}
    </div>
  );

  return (
    <div className="minigame-shell" data-testid="game-dots">
      <PromptBanner
        promptTextAr={question.promptAr}
        showGlyph={false}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-dots">
        <SparkleBurst active={flow.celebrating} />

        <div className="dots-workshop">
          <button
            type="button"
            className={`dot-zone zone-above ${placedAbove > 0 ? 'has-dots' : ''} ${flow.showStrongHint && question.expectedAbove > 0 ? 'hint-glow' : ''}`}
            onClick={() => placeDot('above')}
            data-testid="dot-zone-above"
          >
            <span className="zone-label">أعلى الحرف ({placedAbove})</span>
            {renderDotsRow(placedAbove)}
          </button>

          <div className="skeleton-stage">
            <span className="arabic-glyph skeleton-glyph">
              {flow.celebrating ? targetDef?.char : question.skeletonGlyph}
            </span>
            <button
              type="button"
              className={`dot-zone zone-inside ${placedInside > 0 ? 'has-dots' : ''} ${flow.showStrongHint && question.expectedInside > 0 ? 'hint-glow' : ''}`}
              onClick={() => placeDot('inside')}
              data-testid="dot-zone-inside"
            >
              <span>داخل الحرف ({placedInside})</span>
              {renderDotsRow(placedInside)}
            </button>
          </div>

          <button
            type="button"
            className={`dot-zone zone-below ${placedBelow > 0 ? 'has-dots' : ''} ${flow.showStrongHint && question.expectedBelow > 0 ? 'hint-glow' : ''}`}
            onClick={() => placeDot('below')}
            data-testid="dot-zone-below"
          >
            <span className="zone-label">أسفل الحرف ({placedBelow})</span>
            {renderDotsRow(placedBelow)}
          </button>
        </div>

        <div className="dots-actions">
          <button type="button" className="btn-secondary" onClick={resetDots}>
            مسح النقاط
          </button>
          <button
            type="button"
            className="btn-chip"
            onClick={checkNoDots}
            data-testid="no-dots-btn"
          >
            بلا نقاط (٠)
          </button>
          <button
            type="button"
            className="btn-primary btn-check-dots"
            onClick={checkSolution}
            data-testid="check-dots-btn"
          >
            تحقق من الحرف ✓
          </button>
        </div>
      </div>
    </div>
  );
};
