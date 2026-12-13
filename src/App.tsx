import React, { useCallback, useEffect, useState } from 'react';
import { LEVEL_BY_ID, LEVELS } from './data/curriculum';
import { ALL_LETTER_IDS } from './data/letters';
import { audioManager } from './engine/audioManager';
import {
  createChildProfile,
  createDefaultSaveData,
  evaluateAndApplyLevelResult,
  hydrateSaveData,
  loadFromLocalStorage,
  loadSaveData,
  persistSaveData,
  type LevelCompletionOutcome,
} from './engine/storage';
import { AchievementsScreen } from './screens/AchievementsScreen';
import { GameplayScreen } from './screens/GameplayScreen';
import { LevelsMapScreen } from './screens/LevelsMapScreen';
import { ParentDashboardScreen } from './screens/ParentDashboardScreen';
import { ProfileSelectorScreen } from './screens/ProfileSelectorScreen';
import { ProgressScreen } from './screens/ProgressScreen';
import { RetryScreen } from './screens/RetryScreen';
import { SettingsScreen } from './screens/SettingsScreen';
import { SplashScreen } from './screens/SplashScreen';
import { VictoryScreen } from './screens/VictoryScreen';
import { WorldsMapScreen } from './screens/WorldsMapScreen';
import type { AppSaveData, AudioSettings, AvatarId, LevelDef, RoundResult, ScreenId } from './types/game';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export const App: React.FC = () => {
  const [saveData, setSaveData] = useState<AppSaveData>(() => loadFromLocalStorage());
  const [screen, setScreen] = useState<ScreenId>('splash');
  const [previousScreen, setPreviousScreen] = useState<ScreenId>('splash');
  const [selectedWorldId, setSelectedWorldId] = useState<number>(1);
  const [activeLevel, setActiveLevel] = useState<LevelDef>(LEVELS[0]);
  const [lastOutcome, setLastOutcome] = useState<LevelCompletionOutcome | null>(null);
  const [lastPracticedLetters, setLastPracticedLetters] = useState<string[]>([]);
  const [installPrompt, setInstallPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  useEffect(() => {
    let mounted = true;
    loadSaveData().then((loaded) => {
      if (mounted) {
        setSaveData(loaded);
        audioManager.setSettings(loaded.settings);
      }
    });
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    audioManager.setSettings(saveData.settings);
  }, [saveData.settings]);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as BeforeInstallPromptEvent);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const updateSave = useCallback((updater: (prev: AppSaveData) => AppSaveData) => {
    setSaveData((prev) => {
      const next = updater(prev);
      persistSaveData(next);
      return next;
    });
  }, []);

  const activeProfile =
    saveData.profiles[saveData.activeProfileId] ??
    Object.values(saveData.profiles)[0] ??
    createDefaultSaveData().profiles.hero_1;

  const navigateTo = useCallback(
    (next: ScreenId) => {
      audioManager.unlock();
      audioManager.playSfx('click');
      setPreviousScreen(screen);
      setScreen(next);
    },
    [screen]
  );

  const handleInstallPwa = async () => {
    if (!installPrompt) return;
    await installPrompt.prompt();
    setInstallPrompt(null);
  };

  const handleStartLevel = (levelId: number) => {
    audioManager.unlock();
    audioManager.playSfx('click');
    const lvl = LEVEL_BY_ID[levelId] ?? LEVELS[0];
    setActiveLevel(lvl);
    setSelectedWorldId(lvl.worldId);
    setScreen('play');
  };

  const handleFinishLevel = useCallback(
    (results: RoundResult[], durationMs: number) => {
      const practiced = results.map((r) => r.targetLetterId);
      setLastPracticedLetters(practiced);

      const outcome = evaluateAndApplyLevelResult(
        activeProfile,
        activeLevel.id,
        results,
        durationMs
      );
      setLastOutcome(outcome);

      updateSave((prev) => ({
        ...prev,
        profiles: {
          ...prev.profiles,
          [activeProfile.id]: outcome.updatedProfile,
        },
      }));

      setScreen(outcome.passed ? 'victory' : 'retry');
    },
    [activeLevel.id, activeProfile, updateSave]
  );

  const handleStartAdaptivePractice = (weakLetterIds: string[]) => {
    const customLevel: LevelDef = {
      id: 10,
      worldId: 2,
      orderInWorld: 10,
      titleAr: 'تدريب ذكي للحروف الصعبة',
      goalAr: 'مراجعة مخصصة للحروف التي تحتاج إلى تثبيت',
      instructionAr: 'هيا نقوّي الحروف الصعبة معاً!',
      audioInstructionKey: 'inst_catcher',
      miniGame: 'catcher',
      skillPillar: 'recognition',
      targetLetterIds: weakLetterIds.length > 0 ? weakLetterIds : ALL_LETTER_IDS,
      distractorLetterIds: ALL_LETTER_IDS,
      roundCount: Math.max(5, Math.min(8, weakLetterIds.length * 2)),
      adaptiveSlots: 2,
    };
    setActiveLevel(customLevel);
    setScreen('play');
  };

  const handleSettingsChange = (nextSettings: AudioSettings) => {
    updateSave((prev) => ({
      ...prev,
      settings: nextSettings,
    }));
  };

  return (
    <div className="app-root" dir="rtl">
      {screen === 'splash' && (
        <SplashScreen
          profile={activeProfile}
          canInstallPwa={Boolean(installPrompt)}
          onInstallPwa={handleInstallPwa}
          onStartPlay={() => {
            audioManager.unlock();
            audioManager.playFeedback('welcome');
            navigateTo('worlds');
          }}
          onNavigate={navigateTo}
        />
      )}

      {screen === 'profiles' && (
        <ProfileSelectorScreen
          profiles={Object.values(saveData.profiles)}
          activeProfileId={activeProfile.id}
          onSelectProfile={(id) => {
            audioManager.playSfx('click');
            updateSave((prev) => ({ ...prev, activeProfileId: id }));
            setScreen('worlds');
          }}
          onCreateProfile={(nameAr, avatar: AvatarId) => {
            const id = `hero_${Date.now()}`;
            const fresh = createChildProfile(id, nameAr, avatar);
            updateSave((prev) => ({
              ...prev,
              activeProfileId: id,
              profiles: { ...prev.profiles, [id]: fresh },
            }));
            setScreen('worlds');
          }}
          onBack={() => navigateTo('splash')}
        />
      )}

      {screen === 'worlds' && (
        <WorldsMapScreen
          profile={activeProfile}
          onSelectWorld={(wId) => {
            audioManager.playSfx('click');
            setSelectedWorldId(wId);
            setScreen('levels');
          }}
          onNavigate={navigateTo}
        />
      )}

      {screen === 'levels' && (
        <LevelsMapScreen
          worldId={selectedWorldId}
          profile={activeProfile}
          onSwitchWorld={(wId) => setSelectedWorldId(wId)}
          onStartLevel={handleStartLevel}
          onBack={() => navigateTo('worlds')}
        />
      )}

      {screen === 'play' && (
        <GameplayScreen
          level={activeLevel}
          profile={activeProfile}
          settings={saveData.settings}
          onExit={() => setScreen('levels')}
          onFinishLevel={handleFinishLevel}
          onOpenSettings={() => navigateTo('settings')}
        />
      )}

      {screen === 'victory' && lastOutcome && (
        <VictoryScreen
          level={activeLevel}
          outcome={lastOutcome}
          practicedLetterIds={lastPracticedLetters}
          onNextLevel={() => handleStartLevel(Math.min(50, activeLevel.id + 1))}
          onReplay={() => handleStartLevel(activeLevel.id)}
          onLevelsMap={() => setScreen('levels')}
        />
      )}

      {screen === 'retry' && (
        <RetryScreen
          level={activeLevel}
          practicedLetterIds={lastPracticedLetters}
          onRetry={() => handleStartLevel(activeLevel.id)}
          onLevelsMap={() => setScreen('levels')}
        />
      )}

      {screen === 'achievements' && (
        <AchievementsScreen profile={activeProfile} onBack={() => navigateTo('worlds')} />
      )}

      {screen === 'progress' && (
        <ProgressScreen profile={activeProfile} onBack={() => navigateTo('worlds')} />
      )}

      {screen === 'settings' && (
        <SettingsScreen
          settings={saveData.settings}
          canInstallPwa={Boolean(installPrompt)}
          onInstallPwa={handleInstallPwa}
          onChange={handleSettingsChange}
          onBack={() => setScreen(previousScreen === 'play' ? 'play' : 'splash')}
        />
      )}

      {screen === 'parent' && (
        <ParentDashboardScreen
          profile={activeProfile}
          onStartAdaptivePractice={handleStartAdaptivePractice}
          onExportBackup={() => JSON.stringify(saveData, null, 2)}
          onImportBackup={(raw) => {
            try {
              const parsed = hydrateSaveData(JSON.parse(raw));
              setSaveData(parsed);
              persistSaveData(parsed);
              return true;
            } catch {
              return false;
            }
          }}
          onResetProfile={() => {
            const reset = createChildProfile(activeProfile.id, activeProfile.nameAr, activeProfile.avatar);
            updateSave((prev) => ({
              ...prev,
              profiles: { ...prev.profiles, [activeProfile.id]: reset },
            }));
          }}
          onBack={() => navigateTo('splash')}
        />
      )}
    </div>
  );
};

export default App;
