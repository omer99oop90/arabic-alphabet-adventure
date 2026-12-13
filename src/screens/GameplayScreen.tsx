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
  const [results, setResults] = useState<RoundResult[]>([]);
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
    setResults([]);
    setTimeLeft(level.gentleTimerSeconds ?? null);
    audioManager.playInstruction(level.audioInstructionKey, level.instructionAr);
  }, [level.id]);

  useEffect(() => {
    if (timeLeft === null || timeLeft <= 0) return;
    const id = window.setInterval(() => {
      setTimeLeft((t) => (t !== null && t > 0 ? t - 1 : 0));
    }, 1000);
    return () => window.clearInterval(id);
  }, [timeLeft !== null]);

  const handleRoundRecorded = useCallback((res: RoundResult) => {
    resultsRef.current = [...resultsRef.current, res];
    setResults(resultsRef.current);
    setMascotMood(res.correct ? 'cheering' : 'encouraging');
    window.setTimeout(() => setMascotMood('happy'), 900);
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
      } else {
        audioManager.playLetterName(letterId);
      }
    },
    []
  );

  const correctCount = results.filter((r) => r.correct).length;
  const progressPct = Math.min(100, Math.round((correctCount / Math.max(1, targets.length)) * 100));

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
          onAllRoundsDone={handleAllRoundsDone}
          onSpeakPrompt={handleSpeakPrompt}
        />

        <div className="mascot-corner">
          <LabibFox mood={mascotMood} size={82} />
          <div className="mascot-bubble">{level.instructionAr}</div>
        </div>
      </div>
    </div>
  );
};
