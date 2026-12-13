import React, { useMemo, useState } from 'react';
import { LETTER_BY_ID, NON_CONNECTING_LETTERS_GROUP_AR, NON_CONNECTING_LETTER_IDS } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import { buildValidatedClassifyQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const ClassifyGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const isNonConnectingLesson = props.levelId === 24;
  const [introDone, setIntroDone] = useState<boolean>(!isNonConnectingLesson);
  const [shakeBasket, setShakeBasket] = useState<string | null>(null);

  const flow = useRoundFlow(props);

  const question = useMemo(
    () =>
      buildValidatedClassifyQuestion({
        levelId: props.levelId,
        targetLetterId: flow.currentTargetId,
        targetsPool: props.targets,
        roundIdx: flow.roundIdx,
        positionsToTest: props.positionsToTest,
        skillPillar: props.skillPillar,
      }),
    [flow.currentTargetId, flow.roundIdx, props.levelId, props.positionsToTest, props.skillPillar, props.targets]
  );

  if (!introDone && isNonConnectingLesson) {
    return (
      <div className="minigame-shell" data-testid="game-classify-intro">
        <div className="rule-discovery-card">
          <h3>اكتشف القاعدة: الحروف الستة التي لا تتصل بما بعدها</h3>
          <p className="rule-explain-text">
            في الكتابة العربية، هناك <strong>ستة حروف</strong> تتصل بالحرف الذي <strong>قبلها</strong>، لكنها
            <strong> لا تتصل بالحرف الذي يأتي بعدها</strong>:
          </p>

          <div className="six-letters-showcase" aria-label={`الحروف الستة: ${NON_CONNECTING_LETTERS_GROUP_AR}`}>
            {NON_CONNECTING_LETTER_IDS.map((lid) => {
              const def = LETTER_BY_ID[lid];
              return (
                <button
                  key={lid}
                  type="button"
                  className="explore-letter-pill"
                  onClick={() => audioManager.playLetterName(lid)}
                >
                  <span className="arabic-glyph" style={{ color: def?.color }}>{def?.char}</span>
                  <small>{def?.nameAr}</small>
                </button>
              );
            })}
          </div>

          <div className="rule-example-box">
            <div className="example-word arabic-glyph">بَاب</div>
            <p>
              انظر إلى حرف الألف في كلمة (<strong>بَاب</strong>): اتصل بحرف الباء الذي <strong>قبله</strong>، ولم يتصل بحرف الباء الذي <strong>بعده</strong>!
            </p>
          </div>

          <button
            type="button"
            className="btn-primary btn-lg"
            onClick={() => {
              audioManager.playSfx('click');
              setIntroDone(true);
            }}
            data-testid="btn-start-classify-challenge"
          >
            فهمت القاعدة! هيا نبدأ التحدي
          </button>
        </div>
      </div>
    );
  }

  const handleChooseBasket = (basketId: string) => {
    const isCorrect = basketId === question.correctBasketId;
    const chosenIdForTelemetry =
      question.mode === 'letterFamily' ? basketId : flow.currentTargetId;

    const ok = flow.submitAnswer(
      chosenIdForTelemetry,
      isCorrect,
      isCorrect ? undefined : question.explanationAr
    );
    if (!ok) {
      setShakeBasket(basketId);
      window.setTimeout(() => setShakeBasket(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-classify">
      <PromptBanner
        promptTextAr={question.promptAr}
        targetGlyph={question.cardGlyph}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-classify">
        <SparkleBurst active={flow.celebrating} />

        <div className="classify-active-card">
          <span className="arabic-glyph" style={{ color: LETTER_BY_ID[flow.currentTargetId]?.color }}>
            {question.cardGlyph}
          </span>
          <span className="classify-sub">{LETTER_BY_ID[flow.currentTargetId]?.nameAr}</span>
        </div>

        <div className="baskets-row">
          {question.baskets.map((b) => {
            const highlighted = flow.showStrongHint && b.id === question.correctBasketId;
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
