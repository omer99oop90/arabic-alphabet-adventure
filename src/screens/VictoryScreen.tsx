import React, { useEffect } from 'react';
import { LabibFox, NajmaOwl } from '../art/Mascots';
import { BadgeArt, StarIcon } from '../art/WorldArt';
import { ACHIEVEMENTS, WORLDS } from '../data/curriculum';
import { LETTER_BY_ID } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import type { LevelCompletionOutcome } from '../engine/storage';
import type { LevelDef } from '../types/game';

interface VictoryScreenProps {
  level: LevelDef;
  outcome: LevelCompletionOutcome;
  practicedLetterIds: string[];
  onNextLevel: () => void;
  onReplay: () => void;
  onLevelsMap: () => void;
}

export const VictoryScreen: React.FC<VictoryScreenProps> = ({
  level,
  outcome,
  practicedLetterIds,
  onNextLevel,
  onReplay,
  onLevelsMap,
}) => {
  useEffect(() => {
    audioManager.playSfx('fanfare');
    if (level.isFinale) {
      audioManager.playFeedback('graduation');
    } else {
      audioManager.playFeedback('excellent');
    }
  }, [level.id, level.isFinale]);

  const unlockedBadges = ACHIEVEMENTS.filter((a) => outcome.newlyUnlockedBadges.includes(a.id));
  const unlockedWorldDef = outcome.newlyUnlockedWorld
    ? WORLDS.find((w) => w.id === outcome.newlyUnlockedWorld)
    : null;

  return (
    <div className={`screen victory-screen ${level.isFinale ? 'finale-mode' : ''}`} data-testid="screen-victory">
      <div className="confetti-rain" aria-hidden="true">
        {Array.from({ length: 20 }).map((_, i) => (
          <span
            key={i}
            className="confetti-piece"
            style={{
              left: `${(i * 5) % 100}%`,
              animationDelay: `${(i % 6) * 0.18}s`,
              backgroundColor: ['#FBBF24', '#0EA5E9', '#EC4899', '#22C55E', '#8B5CF6'][i % 5],
            }}
          />
        ))}
      </div>

      <div className="result-card">
        <div className="mascots-stage">
          <NajmaOwl mood="cheering" size={96} />
          <LabibFox mood="cheering" size={112} />
        </div>

        <h1>{level.isFinale ? 'مبارك التخرج يا خبير الحروف!' : 'أحسنت يا بطل!'}</h1>
        <p className="result-sub">
          {level.isFinale
            ? 'أكملت جميع المراحل الـ ٥٠ وأتقنت الحروف العربية ببراعة!'
            : `أتممت المرحلة ${level.id}: ${level.titleAr}`}
        </p>

        <div className="victory-stars-row">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`victory-star ${outcome.starsEarned >= s ? 'earned' : ''}`}>
              <StarIcon filled={outcome.starsEarned >= s} size={58} />
            </div>
          ))}
        </div>

        <div className="accuracy-pill">دقة الإجابات: {Math.round(outcome.accuracy * 100)}%</div>

        {unlockedWorldDef && (
          <div className="unlock-banner">
            انفتح عالم جديد: <strong>{unlockedWorldDef.titleAr}</strong>!
          </div>
        )}

        {unlockedBadges.length > 0 && (
          <div className="unlocked-badges-box">
            <h3>أوسمة جديدة حصلت عليها:</h3>
            <div className="unlocked-badges-list">
              {unlockedBadges.map((b) => (
                <div key={b.id} className="mini-badge-pill">
                  <BadgeArt color={b.color} unlocked size={40} />
                  <span>{b.titleAr}</span>
                </div>
              ))}
            </div>
          </div>
        )}

        <div className="practiced-chips">
          {Array.from(new Set(practicedLetterIds))
            .slice(0, 8)
            .map((id) => (
              <button
                key={id}
                type="button"
                className="practiced-letter-chip"
                onClick={() => audioManager.playLetterName(id)}
              >
                <span className="arabic-glyph">{LETTER_BY_ID[id]?.char}</span>
              </button>
            ))}
        </div>

        <div className="result-actions">
          {level.id < 50 && (
            <button type="button" className="btn-primary btn-lg" onClick={onNextLevel} data-testid="btn-next-level">
              المرحلة التالية
            </button>
          )}
          <button type="button" className="btn-secondary" onClick={onReplay} data-testid="btn-replay-level">
            إعادة اللعب
          </button>
          <button type="button" className="btn-chip" onClick={onLevelsMap}>
            خريطة المراحل
          </button>
        </div>
      </div>
    </div>
  );
};
