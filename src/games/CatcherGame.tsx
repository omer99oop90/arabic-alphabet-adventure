import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { getDisplayGlyph, POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface MovingToken {
  id: string;
  letterId: string;
  x: number; // percent 8..82
  y: number; // percent 12..72
  vx: number;
  vy: number;
  color: string;
}

export const CatcherGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const [tokens, setTokens] = useState<MovingToken[]>([]);
  const rafRef = useRef<number | null>(null);

  const optionIds = useMemo(() => {
    const distractors = pickSmartDistractors(
      flow.currentTargetId,
      props.distractorPool,
      5,
      props.profile,
      props.levelId * 100 + flow.roundIdx
    );
    return shuffleNonAlphabetical([flow.currentTargetId, ...distractors], props.levelId * 31 + flow.roundIdx);
  }, [flow.currentTargetId, flow.roundIdx, props.distractorPool, props.levelId, props.profile]);

  useEffect(() => {
    const palette = ['#0EA5E9', '#10B981', '#F59E0B', '#EC4899', '#8B5CF6', '#F43F5E'];
    const initial: MovingToken[] = optionIds.map((letterId, i) => ({
      id: `${flow.roundIdx}-${letterId}-${i}`,
      letterId,
      x: 10 + (i % 3) * 28 + Math.random() * 8,
      y: 12 + Math.floor(i / 3) * 38 + Math.random() * 10,
      vx: (Math.random() > 0.5 ? 1 : -1) * (0.13 + Math.random() * 0.1),
      vy: (Math.random() > 0.5 ? 1 : -1) * (0.11 + Math.random() * 0.09),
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
  }, [flow.roundIdx, optionIds]);

  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const glyph = getDisplayGlyph(flow.currentTargetId, flow.currentPosition);
  const posSuffix = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  const handleTap = (tok: MovingToken) => {
    const ok = flow.submitAnswer(tok.letterId);
    if (!ok) {
      setShakeId(tok.id);
      audioManager.playLetterName(tok.letterId);
      window.setTimeout(() => setShakeId(null), 450);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-catcher">
      <PromptBanner
        promptTextAr={`اصطد حرف ${targetDef?.nameAr ?? ''}${posSuffix}!`}
        targetGlyph={glyph}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-meadow">
        <SparkleBurst active={flow.celebrating} />
        {tokens.map((tok) => {
          const isTarget = tok.letterId === flow.currentTargetId;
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
              <span className="arabic-glyph">{getDisplayGlyph(tok.letterId, flow.currentPosition)}</span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
