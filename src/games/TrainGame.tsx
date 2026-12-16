import React, { useMemo, useRef, useState } from 'react';
import { LetterPropArt } from '../art/LetterPropArt';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { audioManager } from '../engine/audioManager';
import { buildValidatedChoiceQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const TrainGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props, (idx, defaultTarget) => {
    if (props.wordIds && props.wordIds.length > 0) {
      const wid = props.wordIds[idx % props.wordIds.length];
      const word = WORD_BY_ID[wid];
      if (word) {
        const missingIndex = Math.min(word.letters.length - 1, idx % word.letters.length);
        return {
          targetLetterId: word.letters[missingIndex],
          wordId: wid,
        };
      }
    }
    return { targetLetterId: defaultTarget };
  });

  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [dragPos, setDragPos] = useState<{ x: number; y: number } | null>(null);
  const [dropWarning, setDropWarning] = useState<string | null>(null);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const startPtrRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const dropZoneRef = useRef<HTMLDivElement | null>(null);

  const wordDef = flow.currentWordId ? WORD_BY_ID[flow.currentWordId] : null;
  const missingIndex = wordDef ? Math.min(wordDef.letters.length - 1, flow.roundIdx % wordDef.letters.length) : 0;
  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const posText = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  const question = useMemo(
    () =>
      buildValidatedChoiceQuestion({
        targetLetterId: flow.currentTargetId,
        distractorPool: props.distractorPool,
        distractorCount: 4,
        profile: props.profile,
        seed: props.levelId * 73 + flow.roundIdx,
        position: wordDef ? undefined : flow.currentPosition,
        wordId: flow.currentWordId,
        promptAr: wordDef
          ? `أكمل كلمة (${wordDef.wordAr}) وضع الحرف الناقص في عربة القطار!`
          : `اسحب حرف ${targetDef?.nameAr ?? ''}${posText} أو اضغط عليه ليركب القطار!`,
        audioType: wordDef ? 'word' : 'letterName',
      }),
    [flow.currentPosition, flow.currentTargetId, flow.currentWordId, flow.roundIdx, posText, props.distractorPool, props.levelId, props.profile, targetDef?.nameAr, wordDef]
  );

  const tryPlaceCrate = (letterId: string) => {
    setDropWarning(null);
    audioManager.playSfx('whistle');
    const ok = flow.submitAnswer(letterId, letterId === question.correctOptionId);
    if (!ok) {
      setShakeId(letterId);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  const handlePointerDown = (letterId: string, e: React.PointerEvent<HTMLButtonElement>) => {
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // Ignore in simulated DOM tests
    }
    audioManager.playSfx('drag');
    const cx = Number.isFinite(e.clientX) ? e.clientX : 0;
    const cy = Number.isFinite(e.clientY) ? e.clientY : 0;
    startPtrRef.current = { x: cx, y: cy };
    setDraggingId(letterId);
    setDragPos({ x: cx, y: cy });
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    const cx = Number.isFinite(e.clientX) ? e.clientX : 0;
    const cy = Number.isFinite(e.clientY) ? e.clientY : 0;
    setDragPos({ x: cx, y: cy });
  };

  const handlePointerUp = (letterId: string, e: React.PointerEvent<HTMLButtonElement>) => {
    if (!draggingId) return;
    const cx = Number.isFinite(e.clientX) ? e.clientX : 0;
    const cy = Number.isFinite(e.clientY) ? e.clientY : 0;
    const dx = cx - startPtrRef.current.x;
    const dy = cy - startPtrRef.current.y;
    const travel = Math.hypot(dx, dy);
    const rect = dropZoneRef.current?.getBoundingClientRect();

    setDraggingId(null);
    setDragPos(null);

    if (rect && rect.width > 0) {
      const inside =
        cx >= rect.left - 44 &&
        cx <= rect.right + 44 &&
        cy >= rect.top - 44 &&
        cy <= rect.bottom + 44;
      if (inside) {
        tryPlaceCrate(letterId);
        return;
      }
    }

    // Only accept as intentional tap when pointer barely moved (< 12px)
    if (travel < 12) {
      tryPlaceCrate(letterId);
    } else {
      // Dropped outside target car — snap back smoothly without penalizing the child!
      setDropWarning('اسحب الصندوق إلى العربة المضيئة أو اضغط عليه!');
      window.setTimeout(() => setDropWarning(null), 1800);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-train">
      <PromptBanner
        promptTextAr={question.promptAr}
        targetGlyph={wordDef ? undefined : question.targetGlyph}
        showGlyph={!wordDef}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={dropWarning ?? flow.hintText}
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
                <span className="arabic-glyph">{flow.celebrating ? question.targetGlyph : '؟'}</span>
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
          {question.options.map((opt) => {
            const highlighted = flow.showStrongHint && opt.isCorrect;
            return (
              <button
                key={opt.optionId}
                type="button"
                data-letter-id={opt.letterId}
                className={`crate-tile prop-card ${shakeId === opt.letterId ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                style={
                  draggingId === opt.letterId && dragPos
                    ? { position: 'fixed', left: dragPos.x - 42, top: dragPos.y - 42, zIndex: 80 }
                    : undefined
                }
                onPointerDown={(e) => handlePointerDown(opt.letterId, e)}
                onPointerMove={handlePointerMove}
                onPointerUp={(e) => handlePointerUp(opt.letterId, e)}
                aria-label={`صندوق حرف ${opt.labelAr}`}
              >
                <LetterPropArt variant="crate" color={LETTER_BY_ID[opt.letterId]?.color} size={78} />
                <span className="arabic-glyph prop-glyph" style={{ color: LETTER_BY_ID[opt.letterId]?.color }}>
                  {opt.glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
