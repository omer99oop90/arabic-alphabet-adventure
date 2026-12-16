import React, { useMemo, useState } from 'react';
import { LetterPropArt } from '../art/LetterPropArt';
import { LETTER_BY_ID } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import { buildValidatedChoiceQuestion } from '../engine/educationalRules';
import type { ChildProfile } from '../types/game';
import { POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

export const ListenGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const isPhoneticRound = props.levelId === 31;
  const flow = useRoundFlow(props);
  const [shakeId, setShakeId] = useState<string | null>(null);

  const posHint = isPhoneticRound
    ? 'استمع إلى صوت الحرف (بالفتحة) ثم اختر الحرف الصحيح!'
    : flow.currentPosition
      ? `استمع ثم اختر شكل الحرف (${POSITION_LABELS_AR[flow.currentPosition]})`
      : 'استمع جيداً لاسم الحرف ثم اختر الصدفة الصحيحة!';

  const question = useMemo(
    () =>
      buildValidatedChoiceQuestion({
        targetLetterId: flow.currentTargetId,
        distractorPool: props.distractorPool,
        distractorCount: 5,
        profile: props.profile,
        seed: props.levelId * 41 + flow.roundIdx,
        position: flow.currentPosition,
        promptAr: posHint,
        audioType: isPhoneticRound ? 'letterSound' : 'letterName',
      }),
    [flow.currentPosition, flow.currentTargetId, flow.roundIdx, isPhoneticRound, posHint, props.distractorPool, props.levelId, props.profile]
  );

  const playExactAudio = () => {
    if (isPhoneticRound) {
      audioManager.playLetterSound(question.targetLetterId);
    } else {
      audioManager.playLetterName(question.targetLetterId);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-listen">
      <PromptBanner
        promptTextAr={question.promptAr}
        showGlyph={false}
        onReplayAudio={playExactAudio}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-shells">
        <SparkleBurst active={flow.celebrating} />
        <div className="listen-big-speaker">
          <button
            type="button"
            className="speaker-orb"
            onClick={playExactAudio}
            aria-label="تشغيل صوت الحرف"
          >
            <svg width="44" height="44" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3">
              <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" fill="currentColor" />
              <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
              <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
            </svg>
            <span>{isPhoneticRound ? 'اسمع صوت الحرف' : 'اسمع اسم الحرف'}</span>
          </button>
        </div>

        <div className="shells-grid">
          {question.options.map((opt) => {
            const def = LETTER_BY_ID[opt.letterId];
            const highlighted = flow.showStrongHint && opt.isCorrect;
            return (
              <button
                key={opt.optionId}
                type="button"
                data-letter-id={opt.letterId}
                className={`shell-card prop-card ${shakeId === opt.optionId ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                onClick={() => {
                  const ok = flow.submitAnswer(opt.letterId, opt.isCorrect);
                  if (!ok) {
                    setShakeId(opt.optionId);
                    window.setTimeout(() => setShakeId(null), 450);
                  }
                }}
                aria-label={`صدفة حرف ${def?.nameAr ?? opt.letterId}`}
              >
                <LetterPropArt variant="shell" color={def?.color} size={102} />
                <span className="arabic-glyph prop-glyph" style={{ color: def?.color }}>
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
