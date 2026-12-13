import React, { useEffect } from 'react';
import { LabibFox } from '../art/Mascots';
import { LETTER_BY_ID } from '../data/letters';
import { audioManager } from '../engine/audioManager';
import type { LevelDef } from '../types/game';

interface RetryScreenProps {
  level: LevelDef;
  practicedLetterIds: string[];
  onRetry: () => void;
  onLevelsMap: () => void;
}

export const RetryScreen: React.FC<RetryScreenProps> = ({
  level,
  practicedLetterIds,
  onRetry,
  onLevelsMap,
}) => {
  useEffect(() => {
    audioManager.playFeedback('try_again');
  }, [level.id]);

  const uniqueLetters = Array.from(new Set(practicedLetterIds)).slice(0, 6);

  return (
    <div className="screen retry-screen" data-testid="screen-retry">
      <div className="result-card retry-card">
        <LabibFox mood="encouraging" size={120} />
        <h2>أنت قريب جداً يا بطل!</h2>
        <p className="result-sub">
          كل محاولة تجعلنا أقوى! اضغط على الحروف لتسمعها جيداً ثم نحاول معاً مرة أخرى.
        </p>

        <div className="retry-review-row">
          {uniqueLetters.map((id) => {
            const def = LETTER_BY_ID[id];
            if (!def) return null;
            return (
              <button
                key={id}
                type="button"
                className="review-letter-btn"
                onClick={() => audioManager.playLetterName(id)}
              >
                <span className="arabic-glyph" style={{ color: def.color }}>
                  {def.char}
                </span>
                <small>{def.nameAr}</small>
              </button>
            );
          })}
        </div>

        <div className="result-actions">
          <button type="button" className="btn-primary btn-lg" onClick={onRetry} data-testid="btn-retry-again">
            هيا نحاول مرة أخرى!
          </button>
          <button type="button" className="btn-chip" onClick={onLevelsMap}>
            العودة للخريطة
          </button>
        </div>
      </div>
    </div>
  );
};
