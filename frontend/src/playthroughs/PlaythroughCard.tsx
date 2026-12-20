import { Card, Stack, Text } from '@mantine/core';

import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import classes from './PlaythroughCard.module.css';
import { StatusBadge } from './StatusBadge';
import { WhenPlayed } from './WhenPlayed';

interface PlaythroughCardProps {
  playthrough: Playthrough;
  onOpen: () => void;
}

export function PlaythroughCard({ playthrough, onOpen }: PlaythroughCardProps) {
  const { game } = playthrough;

  return (
    <Card
      component="button"
      type="button"
      withBorder
      padding="sm"
      ta="left"
      className={classes.card}
      onClick={onOpen}
    >
      <Card.Section>
        <CoverArt name={game.name} url={game.coverUrl} />
      </Card.Section>
      <Stack gap={4} mt="sm">
        <Text fw={600} lineClamp={2}>
          {game.name}
        </Text>
        <StatusBadge playthrough={playthrough} />
        <WhenPlayed playthrough={playthrough} size="xs" />
      </Stack>
    </Card>
  );
}
