import React, { useEffect, useMemo, useState } from 'react';
import { LetterPropArt } from '../art/LetterPropArt';
import { LETTER_BY_ID, shuffleNonAlphabetical } from '../data/letters';
import { pickSmartDistractors } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile } from '../types/game';
import { getDisplayGlyph, POSITION_LABELS_AR, PromptBanner, SparkleBurst, type MiniGameProps } from './shared';
import { useRoundFlow } from './useRoundFlow';

interface HiddenCard {
  uid: string;
  letterId: string;
  glyph: string;
  tilt: number;
  found: boolean;
}

export const SearchGame: React.FC<MiniGameProps & { profile: ChildProfile }> = (props) => {
  const flow = useRoundFlow(props);
  const [cards, setCards] = useState<HiddenCard[]>([]);
  const [shakeUid, setShakeUid] = useState<string | null>(null);

  const generated = useMemo(() => {
    const distractors = pickSmartDistractors(
      flow.currentTargetId,
      props.distractorPool,
      9,
      props.profile,
      props.levelId * 67 + flow.roundIdx
    );
    const targetGlyph = getDisplayGlyph(flow.currentTargetId, flow.currentPosition);
    const validDistractors = distractors.filter(
      (id) => getDisplayGlyph(id, flow.currentPosition) !== targetGlyph
    );
    const list = [
      flow.currentTargetId,
      flow.currentTargetId,
      flow.currentTargetId,
      ...validDistractors.slice(0, 9),
    ];
    return shuffleNonAlphabetical(list, props.levelId * 91 + flow.roundIdx).map((letterId, idx) => ({
      uid: `${flow.roundIdx}-${idx}-${letterId}`,
      letterId,
      glyph: getDisplayGlyph(letterId, flow.currentPosition),
      tilt: ((idx % 5) - 2) * 4,
      found: false,
    }));
  }, [flow.currentPosition, flow.currentTargetId, flow.roundIdx, props.distractorPool, props.levelId, props.profile]);

  useEffect(() => {
    setCards(generated);
  }, [generated]);

  const targetCount = cards.filter((c) => c.letterId === flow.currentTargetId).length;
  const foundCount = cards.filter((c) => c.letterId === flow.currentTargetId && c.found).length;
  const targetDef = LETTER_BY_ID[flow.currentTargetId];
  const glyph = getDisplayGlyph(flow.currentTargetId, flow.currentPosition);
  const posSuffix = flow.currentPosition ? ` (${POSITION_LABELS_AR[flow.currentPosition]})` : '';

  const handleCardTap = (card: HiddenCard) => {
    if (card.found) return;
    if (card.letterId === flow.currentTargetId) {
      audioManager.playSfx('pop');
      const nextCards = cards.map((c) => (c.uid === card.uid ? { ...c, found: true } : c));
      setCards(nextCards);
      const nextFound = nextCards.filter((c) => c.letterId === flow.currentTargetId && c.found).length;
      if (nextFound >= targetCount) {
        flow.submitAnswer(card.letterId, true);
      }
    } else {
      setShakeUid(card.uid);
      flow.submitAnswer(card.letterId, false);
      window.setTimeout(() => setShakeUid(null), 420);
    }
  };

  return (
    <div className="minigame-shell" data-testid="game-search">
      <PromptBanner
        promptTextAr={`ابحث عن ${targetCount} بطاقات لحرف ${targetDef?.nameAr ?? ''}${posSuffix} (${foundCount}/${targetCount})`}
        targetGlyph={glyph}
        showGlyph={true}
        onReplayAudio={flow.replayPrompt}
        hintTextAr={flow.hintText}
      />

      <div className="play-arena arena-search">
        <SparkleBurst active={flow.celebrating} />
        <div className="search-grid">
          {cards.map((card) => {
            const isTarget = card.letterId === flow.currentTargetId;
            const highlighted = flow.showStrongHint && isTarget && !card.found;
            return (
              <button
                key={card.uid}
                type="button"
                data-letter-id={card.letterId}
                className={`search-tile prop-card ${card.found ? 'found' : ''} ${shakeUid === card.uid ? 'shake' : ''} ${highlighted ? 'hint-glow' : ''}`}
                style={{ transform: `rotate(${card.tilt}deg)` }}
                onClick={() => handleCardTap(card)}
                aria-label={`بطاقة ${LETTER_BY_ID[card.letterId]?.nameAr ?? ''}`}
              >
                <LetterPropArt variant="leaf" color={LETTER_BY_ID[card.letterId]?.color} size={84} />
                <span className="arabic-glyph prop-glyph" style={{ color: LETTER_BY_ID[card.letterId]?.color }}>
                  {card.glyph}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
};
