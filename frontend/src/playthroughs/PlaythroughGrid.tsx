import { SimpleGrid } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { PlaythroughCard } from './PlaythroughCard';

interface PlaythroughGridProps {
  playthroughs: Playthrough[];
  onOpen: (playthrough: Playthrough) => void;
}

export function PlaythroughGrid({ playthroughs, onOpen }: PlaythroughGridProps) {
  return (
    <SimpleGrid cols={{ base: 2, xs: 3, md: 4, lg: 5, xl: 6 }}>
      {playthroughs.map((playthrough) => (
        <PlaythroughCard key={playthrough.id} playthrough={playthrough} onOpen={() => onOpen(playthrough)} />
      ))}
    </SimpleGrid>
  );
}
