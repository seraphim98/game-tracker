import { Text } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { formatDate } from './formatDate';

export function WhenPlayed({ playthrough: { startedOn, completedOn, playedYear } }: { playthrough: Playthrough }) {
  return (
    <div>
      {playedYear && <Text size="sm">Played in {playedYear}</Text>}
      {startedOn && <Text size="sm">Started {formatDate(startedOn)}</Text>}
      {completedOn && <Text size="sm">Finished {formatDate(completedOn)}</Text>}
    </div>
  );
}
