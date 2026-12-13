import React from 'react';
import { AvatarArt } from '../art/Mascots';
import { StarIcon, WorldEmblem } from '../art/WorldArt';
import { LEVELS, WORLDS } from '../data/curriculum';
import { getTotalStars } from '../engine/storage';
import type { ChildProfile, ScreenId } from '../types/game';

interface WorldsMapProps {
  profile: ChildProfile;
  onSelectWorld: (worldId: number) => void;
  onNavigate: (screen: ScreenId) => void;
}

export const WorldsMapScreen: React.FC<WorldsMapProps> = ({
  profile,
  onSelectWorld,
  onNavigate,
}) => {
  const totalStars = getTotalStars(profile);

  return (
    <div className="screen worlds-screen" data-testid="screen-worlds">
      <header className="sub-header">
        <button type="button" className="btn-back" onClick={() => onNavigate('splash')}>
          البداية
        </button>
        <h2>خريطة العوالم الخمسة</h2>
        <div className="stars-pill">
          <StarIcon filled size={22} />
          <span>{totalStars} / 150</span>
        </div>
      </header>

      <div className="worlds-nav-bar">
        <button type="button" className="btn-chip" onClick={() => onNavigate('profiles')}>
          <AvatarArt avatar={profile.avatar} size={26} />
          <span>{profile.nameAr}</span>
        </button>
        <button type="button" className="btn-chip" onClick={() => onNavigate('progress')}>
          الحروف الـ ٢٨
        </button>
        <button type="button" className="btn-chip" onClick={() => onNavigate('achievements')}>
          الأوسمة
        </button>
        <button type="button" className="btn-chip" onClick={() => onNavigate('parent')}>
          ولي الأمر
        </button>
      </div>

      <div className="worlds-path">
        {WORLDS.map((world) => {
          const unlocked = profile.unlockedWorlds.includes(world.id);
          const worldLevels = LEVELS.filter((l) => l.worldId === world.id);
          const worldStars = worldLevels.reduce(
            (sum, l) => sum + (profile.levels[l.id]?.stars ?? 0),
            0
          );
          const completedCount = worldLevels.filter((l) => profile.levels[l.id]?.completed).length;

          return (
            <button
              key={world.id}
              type="button"
              disabled={!unlocked}
              data-testid={`world-card-${world.id}`}
              className={`world-card ${unlocked ? 'unlocked' : 'locked'}`}
              style={{ background: world.bgGradient, borderColor: world.themeColor }}
              onClick={() => onSelectWorld(world.id)}
            >
              <div className="world-card-emblem">
                <WorldEmblem worldId={world.id} size={74} />
              </div>

              <div className="world-card-info">
                <div className="world-card-top">
                  <span className="world-num" style={{ backgroundColor: world.themeColor }}>
                    العالم {world.id}
                  </span>
                  <span className="world-stars-badge">★ {worldStars} / 30</span>
                </div>
                <h3>{world.titleAr}</h3>
                <p className="world-sub">{world.subtitleAr}</p>
                <p className="world-desc">{world.descriptionAr}</p>
                <div className="world-progress-row">
                  <span>{completedCount} / 10 مراحل</span>
                  <span className="world-reward-tag">
                    {unlocked ? `المكافأة: ${world.rewardTitleAr}` : 'أكمل العالم السابق للفتح'}
                  </span>
                </div>
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
};
