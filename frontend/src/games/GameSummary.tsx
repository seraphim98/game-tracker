import { Box, Group, Text } from '@mantine/core';

import type { CatalogueGame } from '../api/CatalogueGame';
import type { Game } from '../api/Game';
import { CoverArt } from './CoverArt';

export function GameSummary({ game }: { game: Game | CatalogueGame }) {
  const details = [game.releaseYear, game.publisher].filter(Boolean).join(' · ');

  return (
    <Group wrap="nowrap" gap="sm">
      <Box w={40} flex="none">
        <CoverArt name={game.name} url={game.coverUrl} />
      </Box>
      <div>
        <Text size="sm" fw={500}>
          {game.name}
        </Text>
        <Text size="xs" c="dimmed">
          {details}
        </Text>
      </div>
    </Group>
  );
}
