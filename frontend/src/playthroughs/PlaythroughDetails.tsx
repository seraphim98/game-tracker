import { Box, Button, Group, Stack, Text, Title } from '@mantine/core';
import { IconPencil } from '@tabler/icons-react';

import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import { PlayingTag } from './PlayingTag';
import { playthroughStatus } from './playthroughStatus';
import { WhenPlayed } from './WhenPlayed';

interface PlaythroughDetailsProps {
  playthrough: Playthrough;
  onEdit: () => void;
}

export function PlaythroughDetails({ playthrough, onEdit }: PlaythroughDetailsProps) {
  const { game } = playthrough;
  const facts = [
    { label: 'Released', value: game.releaseYear },
    { label: 'Series', value: game.series },
    { label: 'Publisher', value: game.publisher },
    { label: 'Genres', value: game.genres.join(', ') },
    { label: 'Platform', value: playthrough.platform },
    { label: 'Hours played', value: playthrough.hours },
  ].filter(({ value }) => value !== null && value !== '');

  return (
    <Group align="flex-start" wrap="nowrap" gap="lg">
      <Box w={{ base: 110, xs: 180 }} flex="none">
        <CoverArt name={game.name} url={game.coverUrl} />
      </Box>
      <Stack gap="md" flex={1} miw={0}>
        <Title order={2} size="h3">
          {game.name}
        </Title>
        <div>
          {facts.map(({ label, value }) => (
            <Text key={label} size="sm">
              <Text span c="dimmed" inherit>
                {label}:
              </Text>{' '}
              {value}
            </Text>
          ))}
        </div>
        <Stack gap="xs" align="flex-start">
          {playthroughStatus(playthrough) === 'playing' && <PlayingTag />}
          <WhenPlayed playthrough={playthrough} />
        </Stack>
        <Button leftSection={<IconPencil size={16} />} onClick={onEdit} data-autofocus style={{ alignSelf: 'flex-start' }}>
          Edit
        </Button>
      </Stack>
    </Group>
  );
}
