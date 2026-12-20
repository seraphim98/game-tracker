import { Alert, Button, ScrollArea, Stack, Text, TextInput } from '@mantine/core';
import { useDebouncedValue } from '@mantine/hooks';
import { keepPreviousData, useQuery } from '@tanstack/react-query';
import { type KeyboardEvent, useState } from 'react';

import { useApi } from '../api/ApiContext';
import type { GameChoice } from './GameChoice';
import { GameOptions } from './GameOptions';

/** Looks in the shared list while typing. IGDB has a limit on requests, so it is only asked on demand. */
export function GamePicker({ onPick }: { onPick: (choice: GameChoice) => void }) {
  const api = useApi();
  const [search, setSearch] = useState('');
  const [igdbSearch, setIgdbSearch] = useState('');
  const text = search.trim();
  const [settledText] = useDebouncedValue(text, 250);
  const wantsIgdb = text !== '' && igdbSearch === text;

  const shared = useQuery({
    queryKey: ['games', settledText],
    queryFn: () => api.searchGames(settledText),
    enabled: settledText !== '',
    placeholderData: keepPreviousData,
  });

  const igdb = useQuery({
    queryKey: ['catalogue', igdbSearch],
    queryFn: () => api.searchCatalogue(igdbSearch),
    enabled: wantsIgdb,
    staleTime: Infinity,
  });

  const askIgdb = () => {
    setIgdbSearch(text);

    if (wantsIgdb && igdb.isError) {
      void igdb.refetch();
    }
  };

  const askIgdbOnEnter = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      askIgdb();
    }
  };

  const error = shared.error ?? (wantsIgdb ? igdb.error : null);

  return (
    <Stack gap="sm">
      <TextInput
        label="Game"
        placeholder="Search by name"
        maxLength={200}
        autoComplete="off"
        autoFocus
        data-autofocus
        value={search}
        onChange={(event) => setSearch(event.currentTarget.value)}
        onKeyDown={askIgdbOnEnter}
      />
      {error && <Alert color="red">{error.message}</Alert>}
      {text !== '' && (
        <ScrollArea.Autosize mah={320}>
          <Stack gap="md">
            {shared.data && shared.data.length > 0 && (
              <GameOptions
                title="Already in Game Tracker"
                games={shared.data}
                onPick={(game) => onPick({ source: 'shared', game })}
              />
            )}
            {wantsIgdb && igdb.data && igdb.data.length > 0 && (
              <GameOptions title="From IGDB" games={igdb.data} onPick={(game) => onPick({ source: 'igdb', game })} />
            )}
            {wantsIgdb && igdb.data?.length === 0 && <Text size="sm">IGDB has no games matching "{text}".</Text>}
          </Stack>
        </ScrollArea.Autosize>
      )}
      {text !== '' && !(wantsIgdb && igdb.data) && (
        <Button variant="light" loading={wantsIgdb && igdb.isFetching} onClick={askIgdb}>
          Search IGDB for "{text}"
        </Button>
      )}
    </Stack>
  );
}
