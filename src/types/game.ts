export type LetterPosition = 'isolated' | 'initial' | 'medial' | 'final';

export type DotPlacement = 'none' | 'above' | 'below' | 'inside';

export type SimilarFamilyId =
  | 'baa_group'
  | 'jeem_group'
  | 'daal_group'
  | 'raa_group'
  | 'seen_group'
  | 'saad_group'
  | 'taa_group'
  | 'ayn_group'
  | 'faa_group'
  | 'unique';

export interface LetterDef {
  id: string;
  char: string; // Primary display char (e.g. 'أ', 'ب', ...)
  plainChar: string; // Base char for word matching if alif without hamza
  nameAr: string; // e.g. 'أَلِف', 'بَاء'
  phoneticAr: string; // e.g. 'أَ', 'بَ'
  dotlessSkeleton: string; // Dotless base for Dots mini-game
  dotsCount: 0 | 1 | 2 | 3;
  dotPlacement: DotPlacement;
  connectsAfter: boolean; // false for أ د ذ ر ز و
  family: SimilarFamilyId;
  forms: Record<LetterPosition, string>;
  sampleWordId: string;
  color: string;
  difficultyTier: 1 | 2 | 3;
}

export interface WordDef {
  id: string;
  wordAr: string; // Vowelized Arabic word e.g. 'أَسَد'
  plainWordAr: string; // Unvowelized letters array base e.g. 'أسد'
  letters: string[]; // Ordered array of LetterDef IDs e.g. ['alif', 'seen', 'daal']
  displayChars: string[]; // Exact unvowelized Arabic chars in word
  illustrationId: string; // Key into custom CartoonSVG art bank
  audioKey: string;
  category: 'animals' | 'nature' | 'objects' | 'food';
  builderSafe: boolean; // True when every char in displayChars maps 1:1 to standard 28 letters
  syllables?: string[];
}

export type MiniGameType =
  | 'catcher'
  | 'train'
  | 'balloons'
  | 'memory'
  | 'assemble'
  | 'dots'
  | 'listen'
  | 'search'
  | 'wordBuilder'
  | 'flying'
  | 'classify'
  | 'pictureMatch'
  | 'spotDifference';

export type SkillPillar =
  | 'recognition'
  | 'similar'
  | 'positional'
  | 'auditory'
  | 'wordBuilding';

export interface WorldDef {
  id: number;
  slug: string;
  titleAr: string;
  subtitleAr: string;
  descriptionAr: string;
  themeColor: string;
  accentColor: string;
  bgGradient: string;
  badgeId: string;
  rewardTitleAr: string;
}

export interface LevelDef {
  id: number; // 1..50
  worldId: number; // 1..5
  orderInWorld: number; // 1..10
  titleAr: string;
  goalAr: string;
  instructionAr: string;
  audioInstructionKey: string;
  miniGame: MiniGameType;
  skillPillar: SkillPillar;
  targetLetterIds: string[];
  distractorLetterIds: string[];
  wordIds?: string[];
  positionsToTest?: LetterPosition[];
  roundCount: number;
  adaptiveSlots: number; // How many rounds can be dynamically adapted from child weak letters
  gentleTimerSeconds?: number; // Optional bonus star timer (never causes failure!)
  isBoss?: boolean;
  isFinale?: boolean;
}

export type MasteryStatus =
  | 'unseen'
  | 'learning'
  | 'practicing'
  | 'needs_review'
  | 'mastered';

export interface LetterStats {
  letterId: string;
  attempts: number;
  correct: number;
  errors: number;
  totalResponseMs: number;
  recentStreak: number;
  recentErrors: number;
  contextsSeen: SkillPillar[];
  confusedWith: Record<string, number>;
  lastPracticedAt: number;
  masteryScore: number; // 0..100
  status: MasteryStatus;
}

export interface LevelProgress {
  levelId: number;
  unlocked: boolean;
  completed: boolean;
  stars: 0 | 1 | 2 | 3;
  bestAccuracy: number;
  attemptsCount: number;
  lastPlayedAt: number;
}

export interface AudioSettings {
  voiceEnabled: boolean;
  voiceVolume: number; // 0..1
  sfxEnabled: boolean;
  sfxVolume: number; // 0..1
  musicEnabled: boolean;
  musicVolume: number; // 0..1
  speechRate: number; // 0.75 | 0.9 | 1.0
  gentleHints: boolean;
}

export type AvatarId = 'fox' | 'owl' | 'lion' | 'rabbit' | 'butterfly' | 'dolphin';

export interface ChildProfile {
  id: string;
  nameAr: string;
  avatar: AvatarId;
  createdAt: number;
  levels: Record<number, LevelProgress>;
  letterStats: Record<string, LetterStats>;
  unlockedBadges: string[];
  unlockedWorlds: number[];
  totalCorrectAnswers: number;
  totalPlayTimeMs: number;
  streakDays: number;
}

export interface AppSaveData {
  version: number;
  activeProfileId: string;
  profiles: Record<string, ChildProfile>;
  settings: AudioSettings;
}

export interface RoundResult {
  targetLetterId: string;
  chosenLetterId?: string;
  correct: boolean;
  responseMs: number;
  skillPillar: SkillPillar;
  usedHint: boolean;
}

export interface AchievementDef {
  id: string;
  titleAr: string;
  descriptionAr: string;
  iconType: string;
  color: string;
}

export type ScreenId =
  | 'splash'
  | 'profiles'
  | 'worlds'
  | 'levels'
  | 'play'
  | 'victory'
  | 'retry'
  | 'achievements'
  | 'progress'
  | 'settings'
  | 'parent';
