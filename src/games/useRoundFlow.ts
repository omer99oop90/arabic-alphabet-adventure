import { useCallback, useEffect, useRef, useState } from 'react';
import { LETTER_BY_ID } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import type { LetterPosition } from '../types/game';
import type { MiniGameProps } from './shared';

export function useRoundFlow(
  props: MiniGameProps,
  getWordForRound?: (roundIdx: number, targetId: string) => string | undefined
) {
  const { targets, positionsToTest, gentleHints, skillPillar, onRoundRecorded, onAllRoundsDone, onSpeakPrompt } = props;
  const [roundIdx, setRoundIdx] = useState(0);
  const [mistakesInRound, setMistakesInRound] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const lockedRef = useRef<boolean>(false);

  const currentTargetId = targets[roundIdx] ?? targets[0];
  const currentPosition: LetterPosition | undefined =
    positionsToTest && positionsToTest.length > 0
      ? positionsToTest[roundIdx % positionsToTest.length]
      : undefined;
  const currentWordId = getWordForRound ? getWordForRound(roundIdx, currentTargetId) : undefined;

  useEffect(() => {
    startTimeRef.current = Date.now();
    lockedRef.current = false;
    setMistakesInRound(0);
    setUsedHint(false);
    setHintText(null);
    setCelebrating(false);
    onSpeakPrompt(currentTargetId, currentWordId);
  }, [roundIdx, currentTargetId, currentWordId]);

  const submitAnswer = useCallback(
    (chosenLetterId: string, isCorrectOverride?: boolean) => {
      if (lockedRef.current) return false;
      const correct = isCorrectOverride !== undefined ? isCorrectOverride : chosenLetterId === currentTargetId;
      const responseMs = Date.now() - startTimeRef.current;

      if (correct) {
        lockedRef.current = true;
        audioManager.playSfx('success');
        audioManager.playRandomPraise();
        setCelebrating(true);

        onRoundRecorded({
          targetLetterId: currentTargetId,
          chosenLetterId,
          correct: mistakesInRound === 0,
          responseMs,
          skillPillar,
          usedHint,
        });

        window.setTimeout(() => {
          if (roundIdx + 1 >= targets.length) {
            onAllRoundsDone();
          } else {
            setRoundIdx((r) => r + 1);
          }
        }, 720);
        return true;
      }

      // Gentle error handling — never lose! Record adaptive error & offer progressive hint
      audioManager.playSfx('gentle_oops');
      const nextMistakes = mistakesInRound + 1;
      setMistakesInRound(nextMistakes);

      onRoundRecorded({
        targetLetterId: currentTargetId,
        chosenLetterId,
        correct: false,
        responseMs,
        skillPillar,
        usedHint,
      });

      if (gentleHints && nextMistakes >= 1) {
        setUsedHint(true);
        const def = LETTER_BY_ID[currentTargetId];
        if (def) {
          const dotsInfo =
            def.dotsCount === 0
              ? 'هذا الحرف بلا نقاط!'
              : def.dotsCount === 1
                ? `له نقطة واحدة ${def.dotPlacement === 'below' ? 'تحته' : def.dotPlacement === 'inside' ? 'بداخله' : 'فوقه'}`
                : def.dotsCount === 2
                  ? `له نقطتان ${def.dotPlacement === 'below' ? 'تحته' : 'فوقه'}`
                  : 'له ٣ نقاط فوقه';
          setHintText(`تلميح: حرف ${def.nameAr} — ${dotsInfo}`);
        }
        if (nextMistakes === 2) {
          audioManager.playLetterName(currentTargetId);
        }
      }
      return false;
    },
    [currentTargetId, gentleHints, mistakesInRound, onAllRoundsDone, onRoundRecorded, roundIdx, skillPillar, targets.length, usedHint]
  );

  const replayPrompt = useCallback(() => {
    onSpeakPrompt(currentTargetId, currentWordId);
  }, [currentTargetId, currentWordId, onSpeakPrompt]);

  return {
    roundIdx,
    totalRounds: targets.length,
    currentTargetId,
    currentPosition,
    currentWordId,
    mistakesInRound,
    usedHint,
    celebrating,
    hintText,
    showStrongHint: gentleHints && mistakesInRound >= 2,
    submitAnswer,
    replayPrompt,
  };
}
