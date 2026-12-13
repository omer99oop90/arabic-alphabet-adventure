import { useCallback, useEffect, useRef, useState } from 'react';
import { audioManager } from '../engine/audioManager';
import { explainLetterMistake } from '../engine/educationalRules';
import type { LetterPosition } from '../types/game';
import type { MiniGameProps } from './shared';

export interface RoundSpec {
  targetLetterId: string;
  wordId?: string;
  position?: LetterPosition;
}

export function useRoundFlow(
  props: MiniGameProps,
  resolveRoundSpec?: (roundIdx: number, defaultTargetId: string) => RoundSpec
) {
  const {
    targets,
    positionsToTest,
    gentleHints,
    skillPillar,
    onRoundRecorded,
    onRoundProgress,
    onAllRoundsDone,
    onSpeakPrompt,
  } = props;

  const [roundIdx, setRoundIdx] = useState(0);
  const [mistakesInRound, setMistakesInRound] = useState(0);
  const [usedHint, setUsedHint] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const startTimeRef = useRef<number>(Date.now());
  const lockedRef = useRef<boolean>(false);

  const defaultTarget = targets[roundIdx] ?? targets[0];
  const resolved: RoundSpec = resolveRoundSpec
    ? resolveRoundSpec(roundIdx, defaultTarget)
    : {
        targetLetterId: defaultTarget,
        position:
          positionsToTest && positionsToTest.length > 0
            ? positionsToTest[roundIdx % positionsToTest.length]
            : undefined,
      };

  const currentTargetId = resolved.targetLetterId;
  const currentPosition = resolved.position;
  const currentWordId = resolved.wordId;

  useEffect(() => {
    startTimeRef.current = Date.now();
    lockedRef.current = false;
    setMistakesInRound(0);
    setUsedHint(false);
    setHintText(null);
    setCelebrating(false);
    onRoundProgress?.(roundIdx, targets.length);
    onSpeakPrompt(currentTargetId, currentWordId);
  }, [roundIdx, currentTargetId, currentWordId]);

  const submitAnswer = useCallback(
    (
      chosenLetterId: string,
      isCorrectOverride?: boolean,
      customMistakeExplanation?: string
    ) => {
      if (lockedRef.current) return false;
      const correct =
        isCorrectOverride !== undefined
          ? isCorrectOverride
          : chosenLetterId === currentTargetId;
      const responseMs = Date.now() - startTimeRef.current;

      if (correct) {
        lockedRef.current = true;
        audioManager.playSfx('success');
        audioManager.playRandomPraise();
        setCelebrating(true);
        setHintText(null);

        onRoundRecorded({
          targetLetterId: currentTargetId,
          chosenLetterId,
          correct: mistakesInRound === 0,
          responseMs,
          skillPillar,
          usedHint,
        });
        onRoundProgress?.(roundIdx + 1, targets.length);

        window.setTimeout(() => {
          if (roundIdx + 1 >= targets.length) {
            onAllRoundsDone();
          } else {
            setRoundIdx((r) => r + 1);
          }
        }, 720);
        return true;
      }

      // Gentle educational feedback explaining the exact difference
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

      const explanation =
        customMistakeExplanation ??
        explainLetterMistake(
          currentTargetId,
          chosenLetterId,
          skillPillar === 'positional' ? 'positional' : 'general',
          currentPosition
        );
      setHintText(explanation);
      if (gentleHints && nextMistakes >= 1) {
        setUsedHint(true);
      }
      if (nextMistakes === 2) {
        if (currentWordId) audioManager.playWord(currentWordId);
        else audioManager.playLetterName(currentTargetId);
      }
      return false;
    },
    [
      currentPosition,
      currentTargetId,
      currentWordId,
      gentleHints,
      mistakesInRound,
      onAllRoundsDone,
      onRoundProgress,
      onRoundRecorded,
      roundIdx,
      skillPillar,
      targets.length,
      usedHint,
    ]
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
