import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LETTER_BY_ID } from '../data/letters';
import { buildValidatedChoiceQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface MovingToken {
  id: string;
  letterId: string;
  glyph: string;
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
}

export const CatcherGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [tokens, setTokens] = useState<MovingToken[]>([]);
  const rafRef = useRef<number | null>(null);

  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const posSuffix = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  const question = useMemo(
    () =>
      buildValidatedChoiceQuestion({
        targetLetterId: flow.currentTargetId,
        distractorPool: props.distractorPool,
        distractorCount: 5,
        profile: props.profile,
        seed: props.levelId * 100 + flow.roundIdx,
        position: flow.currentPosition,
        promptAr:
          props.skillPillar === 'auditory'
            ? `اسمع الصوت جيداً ثم اصطد الحرف الصحيح!`
            : `اصطد حرف ${targetDef?.nameAr ?? ''}${posSuffix}!`,
        audioType: 'letterName',
      }),
    [flow.currentPosition, flow.currentTargetId, flow.roundIdx, posSuffix, props.distractorPool, props.levelId, props.profile, targetDef?.nameAr]
  );

  useEffect(() => {
    const palette = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#F43F5E'];
    const initial: MovingToken[] = question.options.map((opt, i) => ({
      id: `${flow.roundIdx}-${opt.letterId}-${i}`,
      letterId: opt.letterId,
      glyph: opt.glyph,
      x: 10 + (i % 3) * 28 + Math.random() * 6,
      y: 12 + Math.floor(i / 3) * 38 + Math.random() * 8,
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.11 + Math.random() * 0.08),
      vy: (Math.random() > 0.5 ? 1 : -1) * (0.09 + Math.random() * 0.07),
      color: palette[i % palette.length],
    }));
    setTokens(initial);

    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(40, now - last) / 16.67;
      last = now;
      setTokens((prev) =>
        prev.map((t) => {
          let nx = t.x + t.vx * dt;
          let ny = t.y + t.vy * dt;
          let nvx = t.vx;
          let nvy = t.vy;
          if (nx < 6 || nx > 80) {
            nvx = -nvx;
            nx = Math.max(6, Math.min(80, nx));
          }
          if (ny < 8 || ny > 70) {
            nvy = -nvy;
            ny = Math.max(8, Math.min(70, ny));
          }
          return { ...t, x: nx, y: ny, vx: nvx, vy: nvy };
        })
      );
      rafRef.current = requestAnimationFrame(tick);
    };
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [flow.roundIdx, question]);

  const handleTap = (tok: MovingToken) => {
    const ok = flow.submitAnswer(tok.letterId, tok.letterId === question.correctOptionId);
    if (!ok) {
      setShakeId(tok.id);
      window.setTimeout(() => setShakeId(null), 450);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-catcher">
      <PromptBanner
        promptTextAr={question.promptAr}
        targetGlyph={props.skillPillar === 'auditory' ? undefined : question.targetGlyph}
        showGlyph={props.skillPillar !== 'auditory'}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-meadow">
        <SparkleBurst active={flow.celebrating} />
        {tokens.map((tok) => {
          const isTarget = tok.letterId === question.correctOptionId;
          const highlighted = flow.showStrongHint && isTarget;
          return (
            <button
              key={tok.id}
              type="button"
              data-letter-id={tok.letterId}
              className={`floating-token ${shakeId === tok.id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
              style={{
                left: `${tok.x}%`,
                top: `${tok.y}%`,
                backgroundColor: tok.color,
              }}
              onClick={() => handleTap(tok)}
              aria-label={`حرف ${LETTER_BY_ID[tok.letterId]?.nameAr ?? tok.letterId}`}
            >
              <span className="arabic-glyph">{tok.glyph}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
