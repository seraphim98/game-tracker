import { Badge, Card, Stack, Text } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import { formatDate } from './formatDate';
import { playthroughStatus } from './playthroughStatus';

const statusColours = { Completed: 'green', Playing: 'blue', 'No dates': 'gray' };

interface PlaythroughCardProps {
  playthrough: Playthrough;
  onEdit: (playthrough: Playthrough) => void;
}

export function PlaythroughCard({ playthrough, onEdit }: PlaythroughCardProps) {
  const { game, startedOn, completedOn, playedYear } = playthrough;
  const status = playthroughStatus(playthrough);

  return (
    <Card
      component="button"
      type="button"
      withBorder
      padding="sm"
      ta="left"
      aria-label={`Edit ${game.name}`}
      style={{ cursor: 'pointer' }}
      onClick={() => onEdit(playthrough)}
    >
      <Card.Section>
        <CoverArt name={game.name} url={game.coverUrl} />
      </Card.Section>
      <Stack gap={4} mt="sm">
        <Text fw={600} lineClamp={2}>
          {game.name}
        </Text>
        {game.releaseYear && (
          <Text size="xs" c="dimmed">
            {game.releaseYear}
          </Text>
        )}
        <Badge variant="light" color={statusColours[status]}>
          {status}
        </Badge>
        {playedYear && <Text size="xs">Played in {playedYear}</Text>}
        {startedOn && <Text size="xs">Started {formatDate(startedOn)}</Text>}
        {completedOn && <Text size="xs">Completed {formatDate(completedOn)}</Text>}
      </Stack>
    </Card>
  );
}
