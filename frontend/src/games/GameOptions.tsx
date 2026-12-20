import { Stack, Text, UnstyledButton } from '@mantine/core';

import type { CatalogueGame } from '../api/CatalogueGame';
import type { Game } from '../api/Game';
import { GameSummary } from './GameSummary';

interface GameOptionsProps<Option> {
  title: string;
  games: Option[];
  onPick: (game: Option) => void;
}

export function GameOptions<Option extends Game | CatalogueGame>({ title, games, onPick }: GameOptionsProps<Option>) {
  return (
    <Stack gap="xs" role="group" aria-label={title}>
      <Text size="xs" c="dimmed">
        {title}
      </Text>
      {games.map((game) => (
        <UnstyledButton key={'id' in game ? game.id : game.igdbId} onClick={() => onPick(game)}>
          <GameSummary game={game} />
        </UnstyledButton>
      ))}
    </Stack>
  );
}
