import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { LabibFox } from '../art/Mascots';
import { WorldBackdrop } from '../art/WorldArt';
import { selectAdaptiveTargetsForLevel } from '../engine/adaptiveEngine';
import { audioManager } from '../engine/audioManager';
import { MiniGameRouter } from '../games/MiniGameRouter';
import type { AudioSettings, ChildProfile, LevelDef, RoundResult } from '../types/game';

interface GameplayScreenProps {
  level: LevelDef;
  profile: ChildProfile;
  settings: AudioSettings;
  onExit: () => void;
  onFinishLevel: (results: RoundResult[], durationMs: number) => void;
  onOpenSettings: () => void;
}

export const GameplayScreen: React.FC<GameplayScreenProps> = ({
  level,
  profile,
  settings,
  onExit,
  onFinishLevel,
  onOpenSettings,
}) => {
  const [progressPair, setProgressPair] = useState<{ done: number; total: number }>({
    done: 0,
    total: level.roundCount,
  });
  const [mascotMood, setMascotMood] = useState<'happy' | 'cheering' | 'encouraging'>('happy');
  const [timeLeft, setTimeLeft] = useState<number | null>(level.gentleTimerSeconds ?? null);
  const startTimeRef = useRef(Date.now());
  const resultsRef = useRef<RoundResult[]>([]);
  const finishedRef = useRef(false);

  const targets = useMemo(
    () => selectAdaptiveTargetsForLevel(level, profile, Date.now()),
    [level.id]
  );

  useEffect(() => {
    startTimeRef.current = Date.now();
    resultsRef.current = [];
    finishedRef.current = false;
    setProgressPair({ done: 0, total: targets.length });
    setTimeLeft(level.gentleTimerSeconds ?? null);
    audioManager.playInstruction(level.audioInstructionKey);
  }, [level.id, level.audioInstructionKey, level.gentleTimerSeconds, targets.length]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t !== null && t > 0 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timeLeft !== null]);

  const handleRoundRecorded = useCallback((res: RoundResult) => {
    resultsRef.current = [...resultsRef.current, res];
    setMascotMood(res.correct ? 'cheering' : 'encouraging');
    window.setTimeout(() => setMascotMood('happy'), 900);
  }, []);

  const handleRoundProgress = useCallback((done: number, total: number) => {
    setProgressPair({ done, total: Math.max(1, total) });
  }, []);

  const handleAllRoundsDone = useCallback(() => {
    if (finishedRef.current) return;
    finishedRef.current = true;
    const durationMs = Date.now() - startTimeRef.current;
    onFinishLevel(resultsRef.current, durationMs);
  }, [onFinishLevel]);

  const handleSpeakPrompt = useCallback(
    (letterId: string, wordId?: string) => {
      if (wordId) {
        audioManager.playWord(wordId);
      } else if (level.id === 31) {
        audioManager.playLetterSound(letterId);
      } else {
        audioManager.playLetterName(letterId);
      }
    },
    [level.id]
  );

  const progressPct = Math.min(
    100,
    Math.round((progressPair.done / Math.max(1, progressPair.total)) * 100)
  );

  return (
    <div className="screen gameplay-screen" data-testid="screen-play">
      <WorldBackdrop worldId={level.worldId} />

      <header className="gameplay-hud">
        <button type="button" className="btn-back" onClick={onExit} data-testid="btn-exit-level">
          خروج
        </button>

        <div className="hud-center">
          <div className="hud-title">
            المرحلة {level.id}: {level.titleAr}
          </div>
          <div className="hud-progress-track">
            <div className="hud-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
        </div>

        <div className="hud-right">
          {timeLeft !== null && (
            <span className="bonus-timer" title="نجمة السرعة الإضافية">
              ★ {timeLeft}ث
            </span>
          )}
          <button type="button" className="btn-chip" onClick={onOpenSettings} aria-label="الإعدادات">
            الصوت
          </button>
        </div>
      </header>

      <div className="gameplay-body">
        <MiniGameRouter
          key={level.id}
          level={level}
          profile={profile}
          targets={targets}
          gentleHints={settings.gentleHints}
          onRoundRecorded={handleRoundRecorded}
          onRoundProgress={handleRoundProgress}
          onAllRoundsDone={handleAllRoundsDone}
          onSpeakPrompt={handleSpeakPrompt}
        />

        <div className="mascot-corner">
          <LabibFox mood={mascotMood} size={76} />
          <div className="mascot-bubble">{level.instructionAr}</div>
        </div>
      </div>
    </div>
  );
};
