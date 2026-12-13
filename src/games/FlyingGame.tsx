import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface GliderItem {
  id: string;
  letterId: string;
  x: number;
  baseY: number;
  y: number;
  speed: number;
  color: string;
}

export const FlyingGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const getWord = (idx: number) =>
    props.wordIds && props.wordIds.length > 0 ? props.wordIds[idx % props.wordIds.length] : undefined;

  const flow = useRoundFlow(props, getWord);
  const [gliders, setGliders] = useState<GliderItem[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);

  const targetLetterId = flow.currentWordId
    ? WORD_BY_ID[flow.currentWordId]?.letters[0] ?? flow.currentTargetId
    : flow.currentTargetId;

  const optionIds = useMemo(() => {
    const distractors = pickSmartDistractors(
      targetLetterId,
      props.distractorPool,
      4,
      props.profile,
      props.levelId * 88 + flow.roundIdx
    );
    return shuffleNonAlphabetical([targetLetterId, ...distractors], props.levelId * 23 + flow.roundIdx);
  }, [flow.roundIdx, props.distractorPool, props.levelId, props.profile, targetLetterId]);

  useEffect(() => {
    const colors = ['#0284C7', '#EA580C', '#16A34A', '#9333EA', '#E11D48'];
    const initial: GliderItem[] = optionIds.map((letterId, i) => ({
      id: `${flow.roundIdx}-g-${letterId}-${i}`,
      letterId,
      x: (i * 21) % 85,
      baseY: 14 + (i % 4) * 18,
      y: 14 + (i % 4) * 18,
      speed: 0.16 + (i % 3) * 0.05,
      color: colors[i % colors.length],
    }));
    setGliders(initial);

    let tickCount = 0;
    const loop = () => {
      tickCount += 0.05;
      setGliders((prev) =>
        prev.map((g, idx) => {
          let nx = g.x + g.speed;
          if (nx > 86) nx = -10;
          const ny = g.baseY + Math.sin(tickCount + idx) * 5;
          return { ...g, x: nx, y: ny };
        })
      );
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [flow.roundIdx, optionIds]);

  const wordDef = flow.currentWordId ? WORD_BY_ID[flow.currentWordId] : null;
  const targetDef = LETTER_BY_ID[targetLetterId];

  const handleCatch = (g: GliderItem) => {
    const ok = flow.submitAnswer(g.letterId, g.letterId === targetLetterId);
    if (!ok) {
      setShakeId(g.id);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-flying">
      <PromptBanner
        promptTextAr={
          wordDef
            ? `التقط الطائرة التي تحمل أول حرف من: ${wordDef.wordAr}`
            : `التقط الطائرة التي تحمل حرف: ${targetDef?.nameAr ?? ''}`
        }
        targetGlyph={wordDef ? undefined : targetDef?.char}
        showGlyph={!wordDef}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-clouds">
        <SparkleBurst active={flow.celebrating} />
        {wordDef && (
          <div className="word-corner-card">
            <WordIllustration id={wordDef.illustrationId} size={76} />
          </div>
        )}
        {gliders.map((g) => {
          const highlighted = flow.showStrongHint && g.letterId === targetLetterId;
          return (
            <button
              key={g.id}
              type="button"
              data-letter-id={g.letterId}
              className={`glider-btn ${shakeId === g.id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
              style={{ left: `${g.x}%`, top: `${g.y}%`, borderColor: g.color }}
              onClick={() => handleCatch(g)}
              aria-label={`طائرة حرف ${LETTER_BY_ID[g.letterId]?.nameAr ?? ''}`}
            >
              <svg className="glider-wing" width="44" height="24" viewBox="0 0 44 24" aria-hidden="true">
                <polygon points="2,14 42,4 30,22 20,16" fill={g.color} />
              </svg>
              <span className="arabic-glyph" style={{ color: g.color }}>
                {LETTER_BY_ID[g.letterId]?.char}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
