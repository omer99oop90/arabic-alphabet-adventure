import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface BalloonItem {
  id: string;
  letterId: string;
  x: number;
  y: number;
  speed: number;
  swayOffset: number;
  color: string;
  popped: boolean;
}

export const BalloonsGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const getWord = (idx: number) =>
    props.wordIds && props.wordIds.length > 0 ? props.wordIds[idx % props.wordIds.length] : undefined;

  const flow = useRoundFlow(props, getWord);
  const [balloons, setBalloons] = useState<BalloonItem[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);

  const targetLetterId = flow.currentWordId
    ? WORD_BY_ID[flow.currentWordId]?.letters[0] ?? flow.currentTargetId
    : flow.currentTargetId;

  const optionIds = useMemo(() => {
    const distractors = pickSmartDistractors(
      targetLetterId,
      props.distractorPool,
      5,
      props.profile,
      props.levelId * 55 + flow.roundIdx
    );
    return shuffleNonAlphabetical([targetLetterId, ...distractors], props.levelId * 17 + flow.roundIdx);
  }, [flow.roundIdx, props.distractorPool, props.levelId, props.profile, targetLetterId]);

  useEffect(() => {
    const colors = ['#EF4444', '#0EA5E9', '#22C55E', '#A855F7', '#F59E0B', '#EC4899'];
    const initial: BalloonItem[] = optionIds.map((letterId, i) => ({
      id: `${flow.roundIdx}-b-${letterId}-${i}`,
      letterId,
      x: 8 + i * 14.5,
      y: 55 + (i % 3) * 14,
      speed: 0.08 + (i % 3) * 0.025,
      swayOffset: i * 1.1,
      color: colors[i % colors.length],
      popped: false,
    }));
    setBalloons(initial);

    let t = 0;
    const animate = () => {
      t += 0.04;
      setBalloons((prev) =>
        prev.map((b) => {
          if (b.popped) return b;
          let ny = b.y - b.speed;
          if (ny < -12) ny = 82;
          const sway = Math.sin(t + b.swayOffset) * 0.08;
          return { ...b, y: ny, x: Math.max(4, Math.min(82, b.x + sway)) };
        })
      );
      rafRef.current = requestAnimationFrame(animate);
    };
    rafRef.current = requestAnimationFrame(animate);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [flow.roundIdx, optionIds]);

  const targetDef = LETTER_BY_ID[targetLetterId];
  const wordDef = flow.currentWordId ? WORD_BY_ID[flow.currentWordId] : null;

  const handlePop = (balloon: BalloonItem) => {
    const ok = flow.submitAnswer(balloon.letterId, balloon.letterId === targetLetterId);
    if (ok) {
      audioManager.playSfx('pop');
      setBalloons((prev) =>
        prev.map((b) => (b.id === balloon.id ? { ...b, popped: true } : b))
      );
    } else {
      setShakeId(balloon.id);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-balloons">
      <PromptBanner
        promptTextAr={
          wordDef
            ? `فرقع بالون الحرف الأول لكلمة: ${wordDef.wordAr}`
            : `اسمع وفرقع بالون حرف: ${targetDef?.nameAr ?? ''}`
        }
        targetGlyph={wordDef ? undefined : targetDef?.char}
        showGlyph={!wordDef && props.skillPillar !== 'auditory'}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-sky">
        <SparkleBurst active={flow.celebrating} />
        {wordDef && (
          <div className="word-corner-card">
            <WordIllustration id={wordDef.illustrationId} size={78} />
            <span className="word-corner-label">{wordDef.wordAr}</span>
          </div>
        )}
        {balloons.map((b) => {
          if (b.popped) return null;
          const isTarget = b.letterId === targetLetterId;
          const highlighted = flow.showStrongHint && isTarget;
          return (
            <button
              key={b.id}
              type="button"
              data-letter-id={b.letterId}
              className={`balloon-btn ${shakeId === b.id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
              style={{ left: `${b.x}%`, top: `${b.y}%` }}
              onClick={() => handlePop(b)}
              aria-label={`بالون ${LETTER_BY_ID[b.letterId]?.nameAr ?? ''}`}
            >
              <div className="balloon-body" style={{ backgroundColor: b.color }}>
                <span className="balloon-shine" />
                <span className="arabic-glyph">{LETTER_BY_ID[b.letterId]?.char}</span>
              </div>
              <svg className="balloon-string" width="20" height="32" viewBox="0 0 20 32" aria-hidden="true">
                <path d="M10 0 Q15 10 8 18 T12 32" stroke="#64748B" strokeWidth="2" fill="none" />
              </svg>
            </button>
          );
        })}
      </div>
    </div>
  );
};
