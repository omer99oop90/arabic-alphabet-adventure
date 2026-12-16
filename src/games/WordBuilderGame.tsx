import React, { useEffect, useMemo, useRef, useState } from 'react';
import { LetterPropArt } from '../art/LetterPropArt';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID, WORDS } from '../data/words';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';

export const WordBuilderGame: React.FC<MiniGameProps & { profile: ChildProfile }> = ({
  levelId,
  wordIds,
  distractorPool,
  profile,
  skillPillar,
  gentleHints,
  onRoundRecorded,
  onRoundProgress,
  onAllRoundsDone,
}) => {
  const wordsQueue = useMemo(() => {
    const resolved = (wordIds ?? [])
      .map((id) => WORD_BY_ID[id])
      .filter((w): w is NonNullable<typeof w> => Boolean(w && w.builderSafe));
    return resolved.length > 0 ? resolved : WORDS.filter((w) => w.builderSafe).slice(0, 4);
  }, [wordIds]);

  const [wordIdx, setWordIdx] = useState(0);
  const [placedLetters, setPlacedLetters] = useState<string[]>([]);
  const [shakeTile, setShakeTile] = useState<string | null>(null);
  const [celebrating, setCelebrating] = useState(false);
  const [hintText, setHintText] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  const currentWord = wordsQueue[wordIdx] ?? wordsQueue[0];

  useEffect(() => {
    setPlacedLetters([]);
    setCelebrating(false);
    setHintText(null);
    startRef.current = Date.now();
    onRoundProgress?.(wordIdx, wordsQueue.length);
    audioManager.playWord(currentWord.id);
  }, [wordIdx, currentWord.id, wordsQueue.length]);

  const tileOptions = useMemo(() => {
    const needed = currentWord.letters;
    const distractors = pickSmartDistractors(
      needed[0],
      distractorPool,
      3,
      profile,
      levelId * 97 + wordIdx
    ).filter((id) => !needed.includes(id));

    return shuffleNonAlphabetical(
      [...needed, ...distractors.slice(0, 2)],
      levelId * 51 + wordIdx
    );
  }, [currentWord, distractorPool, levelId, profile, wordIdx]);

  const nextExpectedId = currentWord.letters[placedLetters.length];

  const handleTileTap = (letterId: string, uid: string) => {
    if (celebrating || !nextExpectedId) return;
    const elapsed = Date.now() - startRef.current;

    if (letterId === nextExpectedId) {
      audioManager.playSfx('drop');
      audioManager.playLetterSound(letterId);
      const nextPlaced = [...placedLetters, letterId];
      setPlacedLetters(nextPlaced);
      setHintText(null);

      onRoundRecorded({
        targetLetterId: letterId,
        chosenLetterId: letterId,
        correct: true,
        responseMs: elapsed,
        skillPillar,
        usedHint: false,
      });

      if (nextPlaced.length >= currentWord.letters.length) {
        setCelebrating(true);
        audioManager.playSfx('success');
        onRoundProgress?.(wordIdx + 1, wordsQueue.length);
        window.setTimeout(() => audioManager.playWord(currentWord.id), 320);

        window.setTimeout(() => {
          if (wordIdx + 1 >= wordsQueue.length) {
            onAllRoundsDone();
          } else {
            setWordIdx((w) => w + 1);
          }
        }, 1050);
      }
    } else {
      audioManager.playSfx('gentle_oops');
      setShakeTile(uid);
      onRoundRecorded({
        targetLetterId: nextExpectedId,
        chosenLetterId: letterId,
        correct: false,
        responseMs: elapsed,
        skillPillar,
        usedHint: gentleHints,
      });
      if (gentleHints) {
        const expDef = LETTER_BY_ID[nextExpectedId];
        const chosenDef = LETTER_BY_ID[letterId];
        setHintText(
          `اخترت (${chosenDef?.nameAr ?? ''})، ونحتاج الآن حرف (${expDef?.nameAr ?? ''}: ${expDef?.char ?? ''})`
        );
      }
      window.setTimeout(() => setShakeTile(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-wordBuilder">
      <PromptBanner
        promptTextAr={`كوّن كلمة (${currentWord.wordAr}) من اليمين إلى اليسار! (${wordIdx + 1}/${wordsQueue.length})`}
        showGlyph={false}
        onReplayAudio={() => audioManager.playWord(currentWord.id)}
        hintTextAr={hintText}
      />

      <div className="play-arena arena-word-builder">
        <SparkleBurst active={celebrating} />

        <div className="word-hero-box">
          <WordIllustration id={currentWord.illustrationId} size={96} />
          <div className="word-live-connected arabic-glyph" data-testid="word-live-preview">
            {placedLetters.length === currentWord.letters.length
              ? currentWord.wordAr
              : placedLetters.length > 0
                ? currentWord.displayChars.slice(0, placedLetters.length).join('')
                : '؟'}
          </div>
        </div>

        <div className="word-slots-row">
          {currentWord.displayChars.map((ch, idx) => {
            const filledId = placedLetters[idx];
            const isNext = idx === placedLetters.length;
            return (
              <div
                key={idx}
                className={`word-slot ${filledId ? 'filled' : ''} ${isNext ? 'next-slot' : ''}`}
              >
                <span className="arabic-glyph">
                  {filledId ? ch : isNext ? '؟' : ''}
                </span>
              </div>
            );
          })}
        </div>

        <div className="word-tiles-tray">
          {tileOptions.map((lid, idx) => {
            const uid = `${wordIdx}-${lid}-${idx}`;
            const def = LETTER_BY_ID[lid];
            const placedCountOfLid = placedLetters.filter((p) => p === lid).length;
            const earlierSameCount = tileOptions.slice(0, idx).filter((p) => p === lid).length;
            const isConsumed = earlierSameCount < placedCountOfLid;
            return (
              <button
                key={uid}
                type="button"
                disabled={isConsumed}
                data-letter-id={lid}
                className={`word-letter-tile prop-card ${isConsumed ? 'used' : ''} ${shakeTile === uid ? 'shake' : ''}`}
                onClick={() => handleTileTap(lid, uid)}
              >
                <LetterPropArt variant="crate" color={def?.color} size={78} />
                <span className="arabic-glyph prop-glyph" style={{ color: def?.color }}>
                  {def?.char}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
