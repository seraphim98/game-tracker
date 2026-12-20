import { Alert, Button, Group, NumberInput, SegmentedControl, Select, Stack, TextInput } from '@mantine/core';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type FormEvent, useRef, useState } from 'react';

import { useApi } from '../api/ApiContext';
import type { Playthrough } from '../api/Playthrough';
import { type GameChoice, gameIdFor } from '../games/GameChoice';
import { GamePicker } from '../games/GamePicker';
import { GameSummary } from '../games/GameSummary';
import { DeleteButton } from './DeleteButton';
import { earliestYear, isPlayableYear } from './isPlayableYear';
import { mostHours } from './isValidHours';
import { platformChoices } from './platformChoices';

interface PlaythroughFormProps {
  /** Leave out to add a new one. */
  playthrough?: Playthrough;
  onDone: () => void;
}

export function PlaythroughForm({ playthrough, onDone }: PlaythroughFormProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const firstWhenInput = useRef<HTMLInputElement>(null);
  const [choice, setChoice] = useState<GameChoice | null>(
    playthrough ? { source: 'shared', game: playthrough.game } : null,
  );
  const [startedOn, setStartedOn] = useState(playthrough?.startedOn ?? '');
  const [completedOn, setCompletedOn] = useState(playthrough?.completedOn ?? '');
  const [playedYear, setPlayedYear] = useState(playthrough?.playedYear?.toString() ?? '');
  const [precision, setPrecision] = useState<'dates' | 'year'>(playthrough?.playedYear ? 'year' : 'dates');
  const [platform, setPlatform] = useState(playthrough?.platform ?? null);
  const [hours, setHours] = useState<string | number>(playthrough?.hours ?? '');
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const isSavedGame = playthrough !== undefined && choice?.game.igdbId === playthrough.game.igdbId;
  const platforms = platformChoices(choice?.game.platforms ?? [], isSavedGame ? playthrough.platform : null);
  const thisYear = new Date().getFullYear();
  const knowsDates = precision === 'dates';
  const datesAreBackwards = startedOn !== '' && completedOn !== '' && completedOn < startedOn;
  const yearIsWrong = playedYear !== '' && !isPlayableYear(playedYear, thisYear);
  const whenIsWrong = knowsDates ? datesAreBackwards : yearIsWrong;

  const refreshList = () => queryClient.invalidateQueries({ queryKey: ['playthroughs'] });

  const save = useMutation({
    mutationFn: async (chosen: GameChoice) => {
      const input = {
        gameId: await gameIdFor(chosen, api),
        startedOn: (knowsDates && startedOn) || null,
        completedOn: (knowsDates && completedOn) || null,
        playedYear: knowsDates || playedYear === '' ? null : Number(playedYear),
        platform: platform !== null && platforms.includes(platform) ? platform : null,
        hours: hours === '' ? null : Number(hours),
      };

      return playthrough ? api.updatePlaythrough(playthrough.id, input) : api.createPlaythrough(input);
    },
    onSuccess: () => Promise.all([refreshList(), queryClient.invalidateQueries({ queryKey: ['games'] })]),
  });

  const remove = useMutation({
    mutationFn: (id: string) => api.deletePlaythrough(id),
    onSuccess: async () => {
      await refreshList();
      onDone();
    },
  });

  const busy = save.isPending || remove.isPending;
  const canSave = choice !== null && !whenIsWrong && !busy;
  const error = save.error ?? remove.error;

  const pick = (picked: GameChoice) => {
    setChoice(picked);
    firstWhenInput.current?.focus();
  };

  const saveAndClose = (event: FormEvent) => {
    event.preventDefault();

    if (canSave) {
      save.mutate(choice, { onSuccess: onDone });
    }
  };

  const saveAndAddAnother = () => {
    if (canSave) {
      save.mutate(choice, {
        onSuccess: (saved) => {
          setJustAdded(saved.game.name);
          setChoice(null);
          setStartedOn('');
          setCompletedOn('');
          setPlayedYear('');
          setHours('');
        },
      });
    }
  };

  return (
    <form onSubmit={saveAndClose}>
      <Stack>
        {justAdded && <Alert color="green">Added {justAdded}.</Alert>}
        {choice ? (
          <Group justify="space-between" wrap="nowrap">
            <GameSummary game={choice.game} />
            <Button variant="subtle" onClick={() => setChoice(null)}>
              Change
            </Button>
          </Group>
        ) : (
          <GamePicker onPick={pick} />
        )}
        <SegmentedControl
          aria-label="What you know"
          value={precision}
          onChange={(value) => setPrecision(value === 'year' ? 'year' : 'dates')}
          data={[
            { value: 'dates', label: 'Dates' },
            { value: 'year', label: 'Just the year' },
          ]}
        />
        {knowsDates ? (
          <Group grow align="flex-start">
            <TextInput
              ref={firstWhenInput}
              type="date"
              label="Started"
              max="9999-12-31"
              data-autofocus={playthrough ? true : undefined}
              value={startedOn}
              onChange={(event) => setStartedOn(event.currentTarget.value)}
            />
            <TextInput
              type="date"
              label="Finished"
              max="9999-12-31"
              value={completedOn}
              onChange={(event) => setCompletedOn(event.currentTarget.value)}
              error={datesAreBackwards && 'This is before the start date'}
            />
          </Group>
        ) : (
          <TextInput
            ref={firstWhenInput}
            type="number"
            label="Year played"
            placeholder={String(thisYear)}
            min={earliestYear}
            max={thisYear}
            data-autofocus={playthrough ? true : undefined}
            value={playedYear}
            onChange={(event) => setPlayedYear(event.currentTarget.value)}
            error={yearIsWrong && playedYear.length >= 4 && `Enter a year from ${earliestYear} to ${thisYear}`}
          />
        )}
        <Group grow align="flex-start">
          {platforms.length > 0 && (
            <Select
              label="Platform"
              placeholder="Not set"
              clearable
              data={platforms}
              value={platform !== null && platforms.includes(platform) ? platform : null}
              onChange={setPlatform}
            />
          )}
          <NumberInput
            label="Hours played"
            placeholder="Not set"
            min={1}
            max={mostHours}
            clampBehavior="strict"
            allowDecimal={false}
            allowNegative={false}
            value={hours}
            onChange={setHours}
          />
        </Group>
        {error && <Alert color="red">{error.message}</Alert>}
        <Group justify="space-between">
          {playthrough ? (
            <DeleteButton loading={remove.isPending} onDelete={() => remove.mutate(playthrough.id)} />
          ) : (
            <Button variant="light" disabled={!canSave} onClick={saveAndAddAnother}>
              Save and add another
            </Button>
          )}
          <Button type="submit" disabled={!canSave} loading={save.isPending}>
            Save
          </Button>
        </Group>
      </Stack>
    </form>
  );
}
