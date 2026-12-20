import { Badge } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { playthroughStatus } from './playthroughStatus';

const colours = { Completed: 'green', Playing: 'blue', 'No dates': 'gray' };

export function StatusBadge({ playthrough }: { playthrough: Playthrough }) {
  const status = playthroughStatus(playthrough);

  return (
    <Badge variant="light" color={colours[status]}>
      {status}
    </Badge>
  );
}
