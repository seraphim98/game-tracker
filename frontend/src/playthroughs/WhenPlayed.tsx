import { Text } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { formatDate } from './formatDate';

interface WhenPlayedProps {
  playthrough: Playthrough;
  size: 'xs' | 'sm';
}

export function WhenPlayed({ playthrough: { startedOn, completedOn, playedYear }, size }: WhenPlayedProps) {
  return (
    <div>
      {playedYear && <Text size={size}>Played in {playedYear}</Text>}
      {startedOn && <Text size={size}>Started {formatDate(startedOn)}</Text>}
      {completedOn && <Text size={size}>Completed {formatDate(completedOn)}</Text>}
    </div>
  );
}
