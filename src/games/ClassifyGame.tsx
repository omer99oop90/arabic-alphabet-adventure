import React, { useMemo, useState } from 'react';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import type { ChildProfile, LetterPosition } from '../types/game';
import { POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface BasketDef {
  id: string;
  labelAr: string;
  sampleGlyph: string;
  color: string;
}

export const ClassifyGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [shakeBasket, setShakeBasket] = useState<string | null>(null);

  const isConnectorLevel = props.levelId === 24;
  const isPositionLevel =
    !isConnectorLevel &&
    props.skillPillar === 'positional' &&
    props.positionsToTest &&
    props.positionsToTest.length >= 2;

  const { baskets, correctBasketId, cardGlyph } = useMemo(() => {
    const targetDef = LETTER_BY_ID[flow.currentTargetId];

    if (isConnectorLevel) {
      return {
        baskets: [
          { id: 'connects', labelAr: 'يتصل بما بعده', sampleGlyph: 'بـ', color: '#0EA5E9' },
          { id: 'non_connects', labelAr: 'رافس (لا يتصل بما بعده)', sampleGlyph: 'د / ر / و', color: '#F97316' },
        ] as BasketDef[],
        correctBasketId: targetDef?.connectsAfter ? 'connects' : 'non_connects',
        cardGlyph: targetDef?.char ?? '',
      };
    }

    if (isPositionLevel && props.positionsToTest) {
      const positions = props.positionsToTest;
      const chosenPos: LetterPosition = positions[flow.roundIdx % positions.length];
      return {
        baskets: positions.map((pos, idx) => ({
          id: pos,
          labelAr: POSITION_LABELS_AR[pos],
          sampleGlyph: targetDef?.forms[pos] ?? '',
          color: ['#0EA5E9', '#10B981', '#8B5CF6', '#F59E0B'][idx % 4],
        })) as BasketDef[],
        correctBasketId: chosenPos,
        cardGlyph: targetDef?.forms[chosenPos] ?? targetDef?.char ?? '',
      };
    }

    // Default: classify into matching letter/family baskets
    const pool = Array.from(new Set(props.targets));
    const others = shuffleNonAlphabetical(
      pool.filter((id) => id !== flow.currentTargetId),
      props.levelId * 19 + flow.roundIdx
    ).slice(0, 2);

    const basketLetters = shuffleNonAlphabetical(
      [flow.currentTargetId, ...others],
      props.levelId * 43 + flow.roundIdx
    );

    return {
      baskets: basketLetters.map((id, idx) => ({
        id,
        labelAr: LETTER_BY_ID[id]?.nameAr ?? id,
        sampleGlyph: LETTER_BY_ID[id]?.char ?? '',
        color: ['#10B981', '#0EA5E9', '#F59E0B'][idx % 3],
      })) as BasketDef[],
      correctBasketId: flow.currentTargetId,
      cardGlyph: targetDef?.char ?? '',
    };
  }, [flow.currentTargetId, flow.roundIdx, isConnectorLevel, isPositionLevel, props.levelId, props.positionsToTest, props.targets]);

  const handleChooseBasket = (basketId: string) => {
    const ok = flow.submitAnswer(
      isConnectorLevel || isPositionLevel ? flow.currentTargetId : basketId,
      basketId === correctBasketId
    );
    if (!ok) {
      setShakeBasket(basketId);
      window.setTimeout(() => setShakeBasket(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-classify">
      <PromptBanner
        promptTextAr={
          isConnectorLevel
            ? `هل حرف (${LETTER_BY_ID[flow.currentTargetId]?.nameAr ?? ''}) يتصل بما بعده أم رافس؟`
            : isPositionLevel
              ? `ما موضع شكل الحرف (${cardGlyph}) في الكلمة؟`
              : `ضع الحرف (${LETTER_BY_ID[flow.currentTargetId]?.nameAr ?? ''}) في سلته الصحيحة!`
        }
        targetGlyph={cardGlyph}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-classify">
        <SparkleBurst active={flow.celebrating} />

        <div className="classify-active-card">
          <span className="arabic-glyph" style={{ color: LETTER_BY_ID[flow.currentTargetId]?.color }}>
            {cardGlyph}
          </span>
          <span className="classify-sub">{LETTER_BY_ID[flow.currentTargetId]?.nameAr}</span>
        </div>

        <div className="baskets-row">
          {baskets.map((b) => {
            const highlighted = flow.showStrongHint && b.id === correctBasketId;
            return (
              <button
                key={b.id}
                type="button"
                data-basket-id={b.id}
                className={`classify-basket ${shakeBasket === b.id ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                style={{ borderColor: b.color }}
                onClick={() => handleChooseBasket(b.id)}
              >
                <span className="basket-glyph arabic-glyph" style={{ color: b.color }}>
                  {b.sampleGlyph}
                </span>
                <span className="basket-label">{b.labelAr}</span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
