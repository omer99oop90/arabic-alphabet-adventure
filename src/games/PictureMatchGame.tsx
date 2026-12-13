import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { audioManager } from '../engine/audioManager';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';

export const PictureMatchGame: React.FC<MiniGameProps> = ({
  levelId,
  targets,
  wordIds,
  skillPillar,
  onRoundRecorded,
  onAllRoundsDone,
  onSpeakPrompt,
}) => {
  const activeWords = useMemo(() => {
    const resolved = (wordIds ?? [])
      .map((id) => WORD_BY_ID[id])
      .filter((w): w is NonNullable<typeof w> => Boolean(w));
    if (resolved.length > 0) return resolved.slice(0, 4);
    return targets
      .map((lid) => WORD_BY_ID[LETTER_BY_ID[lid]?.sampleWordId ?? ''])
      .filter((w): w is NonNullable<typeof w> => Boolean(w))
      .slice(0, 4);
  }, [targets, wordIds]);

  const shuffledLetters = useMemo(
    () =>
      shuffleNonAlphabetical(
        activeWords.map((w) => w.letters[0]),
        levelId * 83
      ),
    [activeWords, levelId]
  );

  const [selectedLetter, setSelectedLetter] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<string[]>([]);
  const [shakeWordId, setShakeWordId] = useState<string | null>(null);
  const startRef = useRef(Date.now());

  useEffect(() => {
    setSelectedLetter(null);
    setMatchedIds([]);
    startRef.current = Date.now();
    if (activeWords[0]) onSpeakPrompt(activeWords[0].letters[0], activeWords[0].id);
  }, [levelId]);

  const handleSelectPicture = (wordId: string) => {
    const word = WORD_BY_ID[wordId];
    if (!word) return;
    audioManager.playWord(word.id);

    if (!selectedLetter) return;
    const expectedLetter = word.letters[0];
    const elapsed = Date.now() - startRef.current;

    if (selectedLetter === expectedLetter) {
      audioManager.playSfx('success');
      const nextMatched = [...matchedIds, word.id];
      setMatchedIds(nextMatched);
      setSelectedLetter(null);
      onRoundRecorded({
        targetLetterId: expectedLetter,
        chosenLetterId: selectedLetter,
        correct: true,
        responseMs: elapsed,
        skillPillar,
        usedHint: false,
      });
      startRef.current = Date.now();

      if (nextMatched.length >= activeWords.length) {
        audioManager.playRandomPraise();
        window.setTimeout(() => onAllRoundsDone(), 800);
      }
    } else {
      audioManager.playSfx('gentle_oops');
      setShakeWordId(word.id);
      onRoundRecorded({
        targetLetterId: expectedLetter,
        chosenLetterId: selectedLetter,
        correct: false,
        responseMs: elapsed,
        skillPillar,
        usedHint: false,
      });
      window.setTimeout(() => setShakeWordId(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-pictureMatch">
      <PromptBanner
        promptTextAr={`اضغط على الحرف ثم اختر الصورة التي يبدأ اسمها به (${matchedIds.length}/${activeWords.length})`}
        showGlyph={false}
        onReplayAudio={() => {
          if (selectedLetter) audioManager.playLetterName(selectedLetter);
          else if (activeWords[0]) audioManager.playWord(activeWords[0].id);
        }}
      />

      <div className="play-arena arena-picture-match">
        <SparkleBurst active={matchedIds.length >= activeWords.length} />

        <div className="match-columns">
          <div className="match-col">
            {shuffledLetters.map((lid) => {
              const def = LETTER_BY_ID[lid];
              const isMatched = activeWords.some(
                (w) => w.letters[0] === lid && matchedIds.includes(w.id)
              );
              return (
                <button
                  key={lid}
                  type="button"
                  disabled={isMatched}
                  data-letter-id={lid}
                  className={`match-letter-btn ${selectedLetter === lid ? 'selected' : ''} ${isMatched ? 'matched' : ''}`}
                  onClick={() => {
                    audioManager.playSfx('click');
                    audioManager.playLetterName(lid);
                    setSelectedLetter(lid);
                  }}
                >
                  <span className="arabic-glyph" style={{ color: def?.color }}>
                    {def?.char}
                  </span>
                </button>
              );
            })}
          </div>

          <div className="match-col">
            {activeWords.map((w) => {
              const isMatched = matchedIds.includes(w.id);
              return (
                <button
                  key={w.id}
                  type="button"
                  disabled={isMatched}
                  data-word-id={w.id}
                  className={`match-pic-btn ${isMatched ? 'matched' : ''} ${shakeWordId === w.id ? 'shake' : ''}`}
                  onClick={() => handleSelectPicture(w.id)}
                >
                  <WordIllustration id={w.illustrationId} size={64} />
                  <span className="match-word-label">{w.wordAr}</span>
                </button>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
};
