import React from 'react';
import { StarIcon, WorldBackdrop } from '../art/WorldArt';
import { LEVELS, WORLDS } from '../data/curriculum';
import type { ChildProfile, MiniGameType } from '../types/game';

interface LevelsMapProps {
  worldId: number;
  profile: ChildProfile;
  onSwitchWorld: (worldId: number) => void;
  onStartLevel: (levelId: number) => void;
  onBack: () => void;
}

const MINIGAME_LABELS: Record<MiniGameType, string> = {
  catcher: 'صائد الحروف',
  train: 'قطار الحروف',
  balloons: 'البالونات',
  memory: 'الذاكرة',
  assemble: 'تركيب الحرف',
  dots: 'لعبة النقاط',
  listen: 'الاستماع',
  search: 'البحث',
  wordBuilder: 'بناء الكلمة',
  flying: 'الحروف الطائرة',
  classify: 'التصنيف',
  pictureMatch: 'الصورة والحرف',
  spotDifference: 'اكتشف الاختلاف',
};

export const LevelsMapScreen: React.FC<LevelsMapProps> = ({
  worldId,
  profile,
  onSwitchWorld,
  onStartLevel,
  onBack,
}) => {
  const world = WORLDS.find((w) => w.id === worldId) ?? WORLDS[0];
  const worldLevels = LEVELS.filter((l) => l.worldId === world.id);

  return (
    <div className="screen levels-screen" data-testid="screen-levels">
      <WorldBackdrop worldId={world.id} />

      <header className="sub-header over-bg">
        <button type="button" className="btn-back" onClick={onBack}>
          العوالم
        </button>
        <h2>
          العالم {world.id}: {world.titleAr}
        </h2>
        <div className="header-spacer" />
      </header>

      <div className="world-tabs-strip">
        {WORLDS.map((w) => {
          const isUnlocked = profile.unlockedWorlds.includes(w.id);
          return (
            <button
              key={w.id}
              type="button"
              disabled={!isUnlocked}
              className={`world-tab ${w.id === world.id ? 'active' : ''}`}
              style={w.id === world.id ? { backgroundColor: w.themeColor, color: '#fff' } : undefined}
              onClick={() => onSwitchWorld(w.id)}
            >
              {w.id}. {w.titleAr}
            </button>
          );
        })}
      </div>

      <div className="levels-winding-path">
        {worldLevels.map((lvl, idx) => {
          const prog = profile.levels[lvl.id];
          const unlocked = prog?.unlocked ?? lvl.id === 1;
          const stars = prog?.stars ?? 0;
          const offsetPattern = ['stone-center', 'stone-right', 'stone-center', 'stone-left'];
          const posClass = offsetPattern[idx % offsetPattern.length];

          return (
            <div key={lvl.id} className={`stepping-row ${posClass}`}>
              {idx > 0 && <div className="stepping-dot-trail" aria-hidden="true" />}

              <button
                type="button"
                disabled={!unlocked}
                data-testid={`level-node-${lvl.id}`}
                className={`stepping-stone ${unlocked ? 'unlocked' : 'locked'} ${lvl.isBoss ? 'boss' : ''} ${lvl.isFinale ? 'finale' : ''}`}
                style={unlocked ? { borderColor: world.themeColor } : undefined}
                onClick={() => onStartLevel(lvl.id)}
              >
                <div
                  className="stone-circle"
                  style={{ backgroundColor: unlocked ? world.themeColor : '#94A3B8' }}
                >
                  <span>{lvl.id}</span>
                </div>

                <div className="stone-info">
                  <div className="stone-title-row">
                    <strong>{lvl.titleAr}</strong>
                    <span className="level-game-type">{MINIGAME_LABELS[lvl.miniGame]}</span>
                  </div>
                  <p className="level-goal-text">{lvl.goalAr}</p>
                  <div className="level-node-stars">
                    {[1, 2, 3].map((s) => (
                      <StarIcon key={s} filled={stars >= s} size={20} />
                    ))}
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
