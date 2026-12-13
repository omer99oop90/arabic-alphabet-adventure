import React from 'react';
import type { ChildProfile, LevelDef } from '../types/game';
import { AssembleGame } from './AssembleGame';
import { BalloonsGame } from './BalloonsGame';
import { CatcherGame } from './CatcherGame';
import { ClassifyGame } from './ClassifyGame';
import { DotsGame } from './DotsGame';
import { FlyingGame } from './FlyingGame';
import { ListenGame } from './ListenGame';
import { MemoryGame } from './MemoryGame';
import { PictureMatchGame } from './PictureMatchGame';
import { SearchGame } from './SearchGame';
import { type MiniGameProps } from './shared';
import { SpotDifferenceGame } from './SpotDifferenceGame';
import { TrainGame } from './TrainGame';
import { WordBuilderGame } from './WordBuilderGame';

interface RouterProps {
  level: LevelDef;
  profile: ChildProfile;
  targets: string[];
  onRoundRecorded: MiniGameProps['onRoundRecorded'];
  onRoundProgress?: MiniGameProps['onRoundProgress'];
  onAllRoundsDone: MiniGameProps['onAllRoundsDone'];
  onSpeakPrompt: MiniGameProps['onSpeakPrompt'];
  gentleHints: boolean;
}

export const MiniGameRouter: React.FC<RouterProps> = ({
  level,
  profile,
  targets,
  onRoundRecorded,
  onRoundProgress,
  onAllRoundsDone,
  onSpeakPrompt,
  gentleHints,
}) => {
  const commonProps: MiniGameProps & { profile: ChildProfile } = {
    levelId: level.id,
    targets,
    distractorPool: level.distractorLetterIds,
    skillPillar: level.skillPillar,
    positionsToTest: level.positionsToTest,
    wordIds: level.wordIds,
    gentleHints,
    profile,
    onRoundRecorded,
    onRoundProgress,
    onAllRoundsDone,
    onSpeakPrompt,
  };

  switch (level.miniGame) {
    case 'catcher':
      return <CatcherGame {...commonProps} />;
    case 'balloons':
      return <BalloonsGame {...commonProps} />;
    case 'flying':
      return <FlyingGame {...commonProps} />;
    case 'listen':
      return <ListenGame {...commonProps} />;
    case 'search':
      return <SearchGame {...commonProps} />;
    case 'spotDifference':
      return <SpotDifferenceGame {...commonProps} />;
    case 'dots':
      return <DotsGame {...commonProps} />;
    case 'train':
      return <TrainGame {...commonProps} />;
    case 'classify':
      return <ClassifyGame {...commonProps} />;
    case 'memory':
      return <MemoryGame {...commonProps} />;
    case 'assemble':
      return <AssembleGame {...commonProps} />;
    case 'pictureMatch':
      return <PictureMatchGame {...commonProps} />;
    case 'wordBuilder':
      return <WordBuilderGame {...commonProps} />;
  }
};
