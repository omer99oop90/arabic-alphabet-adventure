import React from 'react';
import { BadgeArt } from '../art/WorldArt';
import { ACHIEVEMENTS } from '../data/curriculum';
import type { ChildProfile } from '../types/game';

interface AchievementsScreenProps {
  profile: ChildProfile;
  onBack: () => void;
}

export const AchievementsScreen: React.FC<AchievementsScreenProps> = ({ profile, onBack }) => {
  const unlockedCount = profile.unlockedBadges.length;

  return (
    <div className="screen sub-screen" data-testid="screen-achievements">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={onBack}>
          رجوع
        </button>
        <h2>الإنجازات والمكافآت ({unlockedCount}/{ACHIEVEMENTS.length})</h2>
        <div className="header-spacer" />
      </header>

      <div className="badges-grid">
        {ACHIEVEMENTS.map((badge) => {
          const unlocked = profile.unlockedBadges.includes(badge.id);
          return (
            <div key={badge.id} className={`badge-card ${unlocked ? 'unlocked' : 'locked'}`}>
              <BadgeArt color={badge.color} unlocked={unlocked} size={74} />
              <strong>{badge.titleAr}</strong>
              <p>{badge.descriptionAr}</p>
              <span className="badge-state">{unlocked ? 'تم الفوز به ★' : 'مقفل حالياً'}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
};
