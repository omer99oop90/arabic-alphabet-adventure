import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { buildValidatedChoiceQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface GliderItem {
  id: string;
  letterId: string;
  glyph: string;
  x: number;
  baseY: number;
  y: number;
  speed: number;
  color: string;
}

export const FlyingGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props, (idx, defaultTarget) => {
    if (props.wordIds && props.wordIds.length > 0) {
      const wid = props.wordIds[idx % props.wordIds.length];
      const word = WORD_BY_ID[wid];
      if (word) {
        return { targetLetterId: word.letters[0], wordId: wid };
      }
    }
    return { targetLetterId: defaultTarget };
  });

  const [gliders, setGliders] = useState<GliderItem[]>([]);
  const [shakeId, setShakeId] = useState<string | null>(null);
  const rafRef = useRef<number | null>(null);

  const wordDef = flow.currentWordId ? WORD_BY_ID[flow.currentWordId] : null;
  const targetDef = LETTER_BY_ID[flow.currentTargetId];

  const question = useMemo(
    () =>
      buildValidatedChoiceQuestion({
        targetLetterId: flow.currentTargetId,
        distractorPool: props.distractorPool,
        distractorCount: 4,
        profile: props.profile,
        seed: props.levelId * 88 + flow.roundIdx,
        wordId: flow.currentWordId,
        promptAr: wordDef
          ? `انظر للصورة واسمع الكلمة ثم التقط طائرة حرفها الأول!`
          : props.skillPillar === 'auditory'
            ? `اسمع الصوت جيداً ثم التقط الطائرة الصحيحة!`
            : `التقط الطائرة التي تحمل حرف: ${targetDef?.nameAr ?? ''}`,
        audioType: wordDef ? 'word' : 'letterName',
      }),
    [flow.currentTargetId, flow.currentWordId, flow.roundIdx, props.distractorPool, props.levelId, props.profile, targetDef?.nameAr, wordDef]
  );

  useEffect(() => {
    const colors = ['#0284C7', '#EA580C', '#16A34A', '#9333EA', '#E11D48'];
    const initial: GliderItem[] = question.options.map((opt, i) => ({
      id: `${flow.roundIdx}-g-${opt.letterId}-${i}`,
      letterId: opt.letterId,
      glyph: opt.glyph,
      x: (i * 21) % 85,
      baseY: 16 + (i % 4) * 18,
      y: 16 + (i % 4) * 18,
      speed: 0.14 + (i % 3) * 0.04,
      color: colors[i % colors.length],
    }));
    setGliders(initial);

    let tickCount = 0;
    const loop = () => {
      tickCount += 0.045;
      setGliders((prev) =>
        prev.map((g, idx) => {
          let nx = g.x + g.speed;
          if (nx > 86) nx = -8;
          const ny = g.baseY + Math.sin(tickCount + idx) * 4.5;
          return { ...g, x: nx, y: ny };
        })
      );
      rafRef.current = requestAnimationFrame(loop);
    };
    rafRef.current = requestAnimationFrame(loop);
    return () => {
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, [flow.roundIdx, question]);

  const handleCatch = (g: GliderItem) => {
    const ok = flow.submitAnswer(g.letterId, g.letterId === question.correctOptionId);
    if (!ok) {
      setShakeId(g.id);
      window.setTimeout(() => setShakeId(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-flying">
      <PromptBanner
        promptTextAr={question.promptAr}
        targetGlyph={wordDef || props.skillPillar === 'auditory' ? undefined : question.targetGlyph}
        showGlyph={!wordDef && props.skillPillar !== 'auditory'}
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
          const highlighted = flow.showStrongHint && g.letterId === question.correctOptionId;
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
                {g.glyph}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
