import React from 'react';
import { AvatarArt, LabibFox, NajmaOwl } from '../art/Mascots';
import { getTotalStars } from '../engine/storage';
import type { ChildProfile, ScreenId } from '../types/game';

interface SplashScreenProps {
  profile: ChildProfile;
  canInstallPwa: boolean;
  onInstallPwa: () => void;
  onStartPlay: () => void;
  onNavigate: (screen: ScreenId) => void;
}

export const SplashScreen: React.FC<SplashScreenProps> = ({
  profile,
  canInstallPwa,
  onInstallPwa,
  onStartPlay,
  onNavigate,
}) => {
  const totalStars = getTotalStars(profile);

  return (
    <div className="screen splash-screen" data-testid="screen-splash">
      <div className="splash-floating-letters" aria-hidden="true">
        {['أ', 'ب', 'ج', 'ش', 'ع', 'ق', 'م', 'ن'].map((ch, idx) => (
          <span key={idx} className={`float-char float-${idx % 4}`}>
            {ch}
          </span>
        ))}
      </div>

      <header className="splash-topbar">
        <button
          type="button"
          className="profile-chip"
          onClick={() => onNavigate('profiles')}
          data-testid="btn-open-profiles"
        >
          <AvatarArt avatar={profile.avatar} size={38} />
          <div className="profile-chip-text">
            <strong>{profile.nameAr}</strong>
            <span>★ {totalStars} / 150</span>
          </div>
        </button>

        <div className="topbar-actions">
          {canInstallPwa && (
            <button type="button" className="btn-chip btn-install" onClick={onInstallPwa}>
              تثبيت اللعبة
            </button>
          )}
          <button
            type="button"
            className="btn-chip"
            onClick={() => onNavigate('settings')}
            data-testid="btn-open-settings"
          >
            الإعدادات
          </button>
          <button
            type="button"
            className="btn-chip btn-parent-chip"
            onClick={() => onNavigate('parent')}
            data-testid="btn-open-parent"
          >
            ولي الأمر
          </button>
        </div>
      </header>

      <main className="splash-hero">
        <div className="mascots-stage">
          <NajmaOwl mood="happy" size={115} className="mascot-bob-slow" />
          <LabibFox mood="cheering" size={135} className="mascot-bob" />
        </div>

        <h1 className="game-title">مغامرة الحروف العربية</h1>
        <p className="game-subtitle">
          تعرّف على الحروف الـ ٢٨ بالصوت والشكل والنقاط، والعب في ٥ عوالم و٥٠ مرحلة تفاعلية!
        </p>

        <button
          type="button"
          className="btn-play-giant"
          onClick={onStartPlay}
          data-testid="btn-start-adventure"
        >
          هيا نلعب!
        </button>

        <div className="splash-quick-links">
          <button
            type="button"
            className="quick-card"
            onClick={() => onNavigate('progress')}
            data-testid="btn-open-progress"
          >
            <span className="quick-title">لوحة الحروف الـ ٢٨</span>
            <span className="quick-sub">اكتشف تقدمك في كل حرف</span>
          </button>
          <button
            type="button"
            className="quick-card"
            onClick={() => onNavigate('achievements')}
            data-testid="btn-open-achievements"
          >
            <span className="quick-title">الأوسمة والمكافآت</span>
            <span className="quick-sub">{profile.unlockedBadges.length} وسام مفتوح</span>
          </button>
        </div>
      </main>
    </div>
  );
};
