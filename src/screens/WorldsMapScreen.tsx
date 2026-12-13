import React from 'react';
import { AvatarArt, LabibFox } from '../art/Mascots';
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
  const highestUnlockedWorld = Math.max(...profile.unlockedWorlds, 1);

  return (
    <div className="screen worlds-screen" data-testid="screen-worlds">
      <div className="worlds-sky-decor" aria-hidden="true">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" className="world-bg-svg">
          <defs>
            <linearGradient id="mapSky" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#BAE6FD" />
              <stop offset="50%" stopColor="#E0F7FA" />
              <stop offset="100%" stopColor="#A7F3D0" />
            </linearGradient>
          </defs>
          <rect width="1200" height="700" fill="url(#mapSky)" />
          <circle cx="1040" cy="110" r="64" fill="#FDE047" opacity="0.85" />
          <ellipse cx="220" cy="110" rx="90" ry="30" fill="#FFFFFF" opacity="0.82" />
          <ellipse cx="640" cy="85" rx="78" ry="26" fill="#FFFFFF" opacity="0.72" />
          <path d="M0 540 Q300 470 600 540 T1200 520 L1200 700 L0 700 Z" fill="#38BDF8" opacity="0.22" />
          <path d="M0 610 Q320 550 640 610 T1200 590 L1200 700 L0 700 Z" fill="#34D399" opacity="0.32" />
        </svg>
      </div>

      <header className="sub-header over-bg">
        <button type="button" className="btn-back" onClick={() => onNavigate('splash')}>
          البداية
        </button>
        <h2>خريطة مغامرة الحروف</h2>
        <div className="stars-pill">
          <StarIcon filled size={22} />
          <span>{totalStars} / 150</span>
        </div>
      </header>

      <div className="worlds-nav-bar over-bg">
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

      <div className="adventure-map-trail over-bg">
        {WORLDS.map((world, index) => {
          const unlocked = profile.unlockedWorlds.includes(world.id);
          const worldLevels = LEVELS.filter((l) => l.worldId === world.id);
          const worldStars = worldLevels.reduce(
            (sum, l) => sum + (profile.levels[l.id]?.stars ?? 0),
            0
          );
          const completedCount = worldLevels.filter((l) => profile.levels[l.id]?.completed).length;
          const isCurrent = world.id === highestUnlockedWorld;
          const alignClass = index % 2 === 0 ? 'island-right' : 'island-left';

          return (
            <div key={world.id} className={`island-row ${alignClass}`}>
              {index > 0 && <div className="trail-connector" aria-hidden="true" />}

              <button
                type="button"
                disabled={!unlocked}
                data-testid={`world-card-${world.id}`}
                className={`world-island ${unlocked ? 'unlocked' : 'locked'} ${isCurrent ? 'current-world' : ''}`}
                style={{
                  background: world.bgGradient,
                  borderColor: world.themeColor,
                }}
                onClick={() => onSelectWorld(world.id)}
              >
                <div className="island-medallion" style={{ borderColor: world.themeColor }}>
                  <WorldEmblem worldId={world.id} size={78} />
                  {isCurrent && (
                    <div className="island-mascot-pin" aria-hidden="true">
                      <LabibFox mood="cheering" size={50} />
                    </div>
                  )}
                </div>

                <div className="island-banner">
                  <div className="world-card-top">
                    <span className="world-num" style={{ backgroundColor: world.themeColor }}>
                      العالم {world.id}
                    </span>
                    <span className="world-stars-badge">★ {worldStars} / 30</span>
                  </div>
                  <h3>{world.titleAr}</h3>
                  <p className="world-sub">{world.subtitleAr}</p>
                  <div className="world-progress-row">
                    <span>{completedCount} / 10 مراحل</span>
                    <span className="world-reward-tag">
                      {unlocked ? world.rewardTitleAr : 'أكمل العالم السابق للفتح'}
                    </span>
                  </div>
                </div>
              </button>
            </div>
          );
        })}
      </div>
    </div>
  );
};
