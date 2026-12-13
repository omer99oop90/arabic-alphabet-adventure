import React, { useEffect, useMemo, useRef, useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { PromptBanner, SparkleBurst, type MiniGameProps } from './shared';

interface MemoryCard {
  uid: string;
  letterId: string;
  variant: 'char' | 'form' | 'word';
  displayText: string;
  illustrationId?: string;
  flipped: boolean;
  matched: boolean;
}

export const MemoryGame: React.FC<MiniGameProps & { profile: ChildProfile }> = ({
  levelId,
  targets,
  skillPillar,
  positionsToTest,
  onRoundRecorded,
  onRoundProgress,
  onAllRoundsDone,
  onSpeakPrompt,
}) => {
  const uniqueTargets = useMemo(
    () => Array.from(new Set(targets)).filter((id) => Boolean(LETTER_BY_ID[id])).slice(0, 4),
    [targets]
  );

  const initialCards = useMemo<MemoryCard[]>(() => {
    const pos = positionsToTest?.[0] ?? 'initial';
    const deck: MemoryCard[] = [];
    uniqueTargets.forEach((id, i) => {
      const def = LETTER_BY_ID[id];
      if (!def) return;
      deck.push({
        uid: `a-${id}-${i}`,
        letterId: id,
        variant: 'char',
        displayText: def.char,
        flipped: false,
        matched: false,
      });

      if (skillPillar === 'positional') {
        deck.push({
          uid: `b-${id}-${i}`,
          letterId: id,
          variant: 'form',
          displayText: def.forms[pos],
          flipped: false,
          matched: false,
        });
      } else if (levelId >= 45) {
        deck.push({
          uid: `b-${id}-${i}`,
          letterId: id,
          variant: 'word',
          displayText: def.nameAr,
          illustrationId: def.sampleWordId,
          flipped: false,
          matched: false,
        });
      } else {
        deck.push({
          uid: `b-${id}-${i}`,
          letterId: id,
          variant: 'char',
          displayText: def.char,
          flipped: false,
          matched: false,
        });
      }
    });
    return shuffleNonAlphabetical(deck, levelId * 131);
  }, [levelId, positionsToTest, skillPillar, uniqueTargets]);

  const [cards, setCards] = useState<MemoryCard[]>(initialCards);
  const [selected, setSelected] = useState<string[]>([]);
  const [busy, setBusy] = useState(false);
  const [celebrating, setCelebrating] = useState(false);
  const startRef = useRef(Date.now());

  useEffect(() => {
    setCards(initialCards);
    setSelected([]);
    setBusy(false);
    setCelebrating(false);
    startRef.current = Date.now();
    onRoundProgress?.(0, uniqueTargets.length);
    if (uniqueTargets[0]) onSpeakPrompt(uniqueTargets[0]);
  }, [initialCards, uniqueTargets.length]);

  const matchedPairs = cards.filter((c) => c.matched).length / 2;

  const handleFlip = (card: MemoryCard) => {
    if (busy || card.flipped || card.matched || selected.includes(card.uid)) return;
    audioManager.playSfx('flip');
    audioManager.playLetterName(card.letterId);

    const nextCards = cards.map((c) => (c.uid === card.uid ? { ...c, flipped: true } : c));
    setCards(nextCards);
    const nextSel = [...selected, card.uid];
    setSelected(nextSel);

    if (nextSel.length === 2) {
      setBusy(true);
      const [firstUid, secondUid] = nextSel;
      const first = nextCards.find((c) => c.uid === firstUid);
      const second = nextCards.find((c) => c.uid === secondUid);
      const elapsed = Date.now() - startRef.current;

      if (first && second && first.letterId === second.letterId) {
        audioManager.playSfx('success');
        const updated = nextCards.map((c) =>
          c.uid === firstUid || c.uid === secondUid ? { ...c, matched: true } : c
        );
        setCards(updated);
        setSelected([]);
        setBusy(false);

        const donePairs = updated.filter((c) => c.matched).length / 2;
        onRoundProgress?.(donePairs, uniqueTargets.length);

        onRoundRecorded({
          targetLetterId: first.letterId,
          chosenLetterId: second.letterId,
          correct: true,
          responseMs: elapsed,
          skillPillar,
          usedHint: false,
        });
        startRef.current = Date.now();

        if (updated.every((c) => c.matched)) {
          setCelebrating(true);
          audioManager.playRandomPraise();
          window.setTimeout(() => onAllRoundsDone(), 850);
        }
      } else {
        if (first && second) {
          onRoundRecorded({
            targetLetterId: first.letterId,
            chosenLetterId: second.letterId,
            correct: false,
            responseMs: elapsed,
            skillPillar,
            usedHint: false,
          });
        }
        window.setTimeout(() => {
          setCards((curr) =>
            curr.map((c) =>
              c.uid === firstUid || c.uid === secondUid ? { ...c, flipped: false } : c
            )
          );
          setSelected([]);
          setBusy(false);
        }, 780);
      }
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-memory">
      <PromptBanner
        promptTextAr={`اقلب البطاقات وطابق الأزواج المتماثلة (${matchedPairs}/${uniqueTargets.length})`}
        showGlyph={false}
        onReplayAudio={() => {
          if (uniqueTargets[0]) onSpeakPrompt(uniqueTargets[0]);
        }}
      />

      <div className="play-arena arena-memory">
        <SparkleBurst active={celebrating} />
        <div className="memory-grid">
          {cards.map((card) => {
            const revealed = card.flipped || card.matched;
            const def = LETTER_BY_ID[card.letterId];
            return (
              <button
                key={card.uid}
                type="button"
                data-letter-id={card.letterId}
                data-matched={card.matched ? 'true' : 'false'}
                className={`memory-card ${revealed ? 'flipped' : ''} ${card.matched ? 'matched' : ''}`}
                onClick={() => handleFlip(card)}
                aria-label={revealed ? `بطاقة ${def?.nameAr ?? ''}` : 'بطاقة مخفية'}
              >
                {revealed ? (
                  card.illustrationId ? (
                    <div className="memory-face-word">
                      <WordIllustration id={card.illustrationId} size={56} />
                      <span>{def?.nameAr}</span>
                    </div>
                  ) : (
                    <span className="arabic-glyph" style={{ color: def?.color }}>
                      {card.displayText}
                    </span>
                  )
                ) : (
                  <span className="memory-back-star">★</span>
                )}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
