import React, { useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { getDisplayGlyph, POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const TrainGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const getWord = (idx: number) =>
    props.wordIds && props.wordIds.length > 0 ? props.wordIds[idx % props.wordIds.length] : undefined;

  const flow = useRoundFlow(props, getWord);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const dropZoneRef = useRef<HTMLDivElement | null>(null);

  const wordDef = flow.currentWordId ? WORD_BY_ID[flow.currentWordId] : null;
  const missingIndex = wordDef ? Math.min(wordDef.letters.length - 1, flow.roundIdx % wordDef.letters.length) : 0;
  const targetLetterId = wordDef ? wordDef.letters[missingIndex] : flow.currentTargetId;

  const crates = useMemo(() => {
    const distractors = pickSmartDistractors(
      targetLetterId,
      props.distractorPool,
      4,
      props.profile,
      props.levelId * 73 + flow.roundIdx
    );
    return shuffleNonAlphabetical([targetLetterId, ...distractors], props.levelId * 29 + flow.roundIdx);
  }, [flow.roundIdx, props.distractorPool, props.levelId, props.profile, targetLetterId]);

  const tryPlaceCrate = (letterId: string) => {
    audioManager.playSfx('whistle');
    const ok = flow.submitAnswer(letterId, letterId === targetLetterId);
    if (!ok) {
      setShakeId(letterId);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  const handlePointerDown = (letterId: string, e: React.PointerEvent<HTMLButtonElement>) => {
    e.currentTarget.setPointerCapture(e.pointerId);
    audioManager.playSfx('drag');
    setDraggingId(letterId);
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    setDragPos({ x: e.clientX, y: e.clientY });
  };

  const handlePointerUp = (letterId: string, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    const rect = dropZoneRef.current?.getBoundingClientRect();
    setDraggingId(null);
    setDragPos(null);

    if (rect) {
      const inside =
        e.clientX >= rect.left - 30 &&
        e.clientX <= rect.right + 30 &&
        e.clientY >= rect.top - 30 &&
        e.clientY <= rect.bottom + 30;
      if (inside) {
        tryPlaceCrate(letterId);
        return;
      }
    }
    // Also support single tap/click when child taps directly without dragging far
    tryPlaceCrate(letterId);
  };

  const targetDef = LETTER_BY_ID[targetLetterId];
  const targetGlyph = getDisplayGlyph(targetLetterId, flow.currentPosition);
  const posText = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  return (
    <div className="minigame-shell" data-testid="game-train">
      <PromptBanner
        promptTextAr={
          wordDef
            ? `أكمل كلمة (${wordDef.wordAr}) وضع الحرف الناقص في عربة القطار!`
            : `اسحب حرف ${targetDef?.nameAr ?? ''}${posText} إلى عربة القطار!`
        }
        targetGlyph={wordDef ? undefined : targetGlyph}
        showGlyph={!wordDef}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-train">
        <SparkleBurst active={flow.celebrating} />

        {wordDef && (
          <div className="train-word-hint">
            <WordIllustration id={wordDef.illustrationId} size={68} />
            <span>{wordDef.wordAr}</span>
          </div>
        )}

        <div className="train-track-wrap">
          <div className="train-cars">
            <div className="locomotive" aria-hidden="true">
              <div className="loco-chimney" />
              <div className="loco-body">قطار الحروف</div>
              <div className="loco-wheels">
                <span className="wheel" />
                <span className="wheel" />
              </div>
            </div>

            {wordDef ? (
              wordDef.displayChars.map((ch, idx) => (
                <div
                  key={idx}
                  ref={idx === missingIndex ? dropZoneRef : undefined}
                  className={`train-car ${idx === missingIndex ? 'train-car-target' : ''}`}
                  data-testid={idx === missingIndex ? 'train-drop-car' : undefined}
                >
                  <span className="arabic-glyph">
                    {idx === missingIndex ? (flow.celebrating ? ch : '؟') : ch}
                  </span>
                  <div className="car-wheels">
                    <span className="wheel" />
                    <span className="wheel" />
                  </div>
                </div>
              ))
            ) : (
              <div ref={dropZoneRef} className="train-car train-car-target" data-testid="train-drop-car">
                <span className="arabic-glyph">{flow.celebrating ? targetGlyph : '؟'}</span>
                <div className="car-wheels">
                  <span className="wheel" />
                  <span className="wheel" />
                </div>
              </div>
            )}
          </div>
          <div className="rail-line" />
        </div>

        <div className="crates-tray">
          {crates.map((id) => {
            const glyph = getDisplayGlyph(id, flow.currentPosition);
            const highlighted = flow.showStrongHint && id === targetLetterId;
            return (
              <button
                key={id}
                type="button"
                data-letter-id={id}
                className={`crate-tile ${shakeId === id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                style={
                  draggingId === id && dragPos
                    ? { position: 'fixed', left: dragPos.x - 42, top: dragPos.y - 42, zIndex: 80 }
                    : undefined
                }
                onPointerDown={(e) => handlePointerDown(id, e)}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(id, e)}
                aria-label={`صندوق حرف ${LETTER_BY_ID[id]?.nameAr ?? ''}`}
              >
                <span className="arabic-glyph" style={{ color: LETTER_BY_ID[id]?.color }}>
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
