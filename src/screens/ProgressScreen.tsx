import React, { useState } from 'react';
import { WordIllustration } from '../art/WordIllustrations';
import { LETTERS, LETTER_BY_ID, NON_CONNECTING_LETTERS_GROUP_AR, shuffleNonAlphabetical } from '../data/letters';
import { WORD_BY_ID } from '../data/words';
import { audioManager } from '../engine/audioManager';
import type { ChildProfile, MasteryStatus } from '../types/game';

interface ProgressScreenProps {
  profile: ChildProfile;
  onBack: () => void;
}

const STATUS_LABELS: Record<MasteryStatus, string> = {
  unseen: 'لم يظهر بعد',
  learning: 'بداية التعلم',
  practicing: 'نتدرب عليه',
  needs_review: 'يحتاج تدريباً إضافياً',
  mastered: 'مُتقن ★',
};

export const ProgressScreen: React.FC<ProgressScreenProps> = ({ profile, onBack }) => {
  const [selectedId, setSelectedId] = useState<string>('baa');
  const [randomOrder, setRandomOrder] = useState<boolean>(true);
  const [seed, setSeed] = useState<number>(17);

  const displayedLetters = randomOrder ? shuffleNonAlphabetical(LETTERS, seed) : LETTERS;
  const selectedDef = LETTER_BY_ID[selectedId] ?? LETTERS[0];
  const selectedStats = profile.letterStats[selectedDef.id];
  const sampleWord = WORD_BY_ID[selectedDef.sampleWordId];

  const masteredCount = Object.values(profile.letterStats).filter((s) => s.status === 'mastered').length;

  return (
    <div className="screen sub-screen" data-testid="screen-progress">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={onBack}>
          رجوع
        </button>
        <h2>كنز الحروف الـ ٢٨ ({masteredCount}/28 مُتقن)</h2>
        <button
          type="button"
          className="btn-chip"
          onClick={() => {
            setRandomOrder((r) => !r);
            setSeed((s) => s + 13);
          }}
        >
          {randomOrder ? 'ترتيب عشوائي ✓' : 'ترتيب هجائي'}
        </button>
      </header>

      <div className="progress-layout">
        <div className="letters-treasure-grid">
          {displayedLetters.map((l) => {
            const st = profile.letterStats[l.id];
            const status = st?.status ?? 'unseen';
            return (
              <button
                key={l.id}
                type="button"
                data-letter-id={l.id}
                className={`treasure-letter-cell status-${status} ${selectedId === l.id ? 'selected' : ''}`}
                onClick={() => {
                  setSelectedId(l.id);
                  audioManager.playLetterName(l.id);
                }}
              >
                <span className="arabic-glyph">{l.char}</span>
                <small>{st?.masteryScore ?? 0}%</small>
              </button>
            );
          })}
        </div>

        <aside className="letter-inspector-card">
          <div className="inspector-top">
            <div className="inspector-big-glyph" style={{ borderColor: selectedDef.color, color: selectedDef.color }}>
              <span className="arabic-glyph">{selectedDef.char}</span>
              <small>{selectedDef.nameAr}</small>
              <div className="inspector-audio-btns">
                <button
                  type="button"
                  className="btn-chip"
                  onClick={() => audioManager.playLetterName(selectedDef.id)}
                >
                  اسمع الاسم
                </button>
                <button
                  type="button"
                  className="btn-chip"
                  onClick={() => audioManager.playLetterSound(selectedDef.id)}
                >
                  اسمع الصوت
                </button>
              </div>
            </div>

            {sampleWord && (
              <button
                type="button"
                className="inspector-word-box"
                onClick={() => audioManager.playWord(sampleWord.id)}
              >
                <WordIllustration id={sampleWord.illustrationId} size={64} />
                <strong>{sampleWord.wordAr}</strong>
              </button>
            )}
          </div>

          <div className="inspector-forms">
            <div>
              <small>منفرد</small>
              <span className="arabic-glyph">{selectedDef.forms.isolated}</span>
            </div>
            <div>
              <small>أول الكلمة</small>
              <span className="arabic-glyph">{selectedDef.forms.initial}</span>
            </div>
            <div>
              <small>وسط الكلمة</small>
              <span className="arabic-glyph">{selectedDef.forms.medial}</span>
            </div>
            <div>
              <small>آخر الكلمة</small>
              <span className="arabic-glyph">{selectedDef.forms.final}</span>
            </div>
          </div>

          <div className="inspector-meta">
            <span>النقاط: {selectedDef.dotsCount}</span>
            <span>
              {selectedDef.connectsAfter
                ? 'يتصل بما قبله وما بعده'
                : `لا يتصل بما بعده (من الحروف الستة: ${NON_CONNECTING_LETTERS_GROUP_AR})`}
            </span>
            <span>الحالة: {STATUS_LABELS[selectedStats?.status ?? 'unseen']}</span>
          </div>
        </aside>
      </div>
    </div>
  );
};
