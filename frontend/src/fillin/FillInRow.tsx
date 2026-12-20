import { useMutation, useQueryClient } from '@tanstack/react-query';
import { type KeyboardEvent, useState } from 'react';

import { useApi } from '../api/ApiContext';
import type { Playthrough } from '../api/Playthrough';
import { CoverArt } from '../games/CoverArt';
import { groupingYear } from '../playthroughs/groupingYear';
import { isValidHours, mostHours } from '../playthroughs/isValidHours';
import { platformChoices } from '../playthroughs/platformChoices';
import classes from './FillInRow.module.css';

interface Details {
  platform: string | null;
  hours: number | null;
}

interface FillInRowProps {
  playthrough: Playthrough;
  onEnter: () => void;
}

/** Saves each field as soon as it is finished with. */
export function FillInRow({ playthrough, onEnter }: FillInRowProps) {
  const api = useApi();
  const queryClient = useQueryClient();
  const [platform, setPlatform] = useState(playthrough.platform);
  const [hoursText, setHoursText] = useState(playthrough.hours?.toString() ?? '');

  const { game } = playthrough;
  const year = groupingYear(playthrough) || 'no date';
  const label = `${game.name}, ${year}`;
  const platforms = platformChoices(game.platforms, playthrough.platform);
  const hoursAreWrong = hoursText !== '' && !isValidHours(hoursText);

  const save = useMutation({
    // One at a time for each game, so an older save can't finish last.
    scope: { id: `fill-in-${playthrough.id}` },
    mutationFn: (details: Details) =>
      api.updatePlaythrough(playthrough.id, {
        gameId: game.id,
        startedOn: playthrough.startedOn,
        completedOn: playthrough.completedOn,
        playedYear: playthrough.playedYear,
        ...details,
      }),
    onSuccess: (saved) =>
      queryClient.setQueryData<Playthrough[]>(['playthroughs'], (list) =>
        list?.map((listed) => (listed.id === saved.id ? saved : listed)),
      ),
  });

  const saveIfChanged = (changed: Partial<Details>) => {
    const lastSent: Details = save.variables ?? playthrough;
    const details: Details = {
      platform,
      hours: hoursText === '' ? null : hoursAreWrong ? lastSent.hours : Number(hoursText),
      ...changed,
    };

    if (save.isError || details.platform !== lastSent.platform || details.hours !== lastSent.hours) {
      save.mutate(details);
    }
  };

  const choosePlatform = (chosen: string | null) => {
    setPlatform(chosen);
    saveIfChanged({ platform: chosen });
  };

  const moveOnEnter = (event: KeyboardEvent) => {
    if (event.key === 'Enter') {
      event.preventDefault();
      onEnter();
    }
  };

  return (
    <li className={classes.row}>
      <div className={classes.cover}>
        <CoverArt name={game.name} url={game.coverUrl} />
      </div>
      <div className={classes.game}>
        <span className={classes.name}>{game.name}</span>
        <span className={classes.quiet}>{year}</span>
      </div>
      <div className={classes.fields}>
        {platforms.length > 0 && (
          <select
            className={classes.platform}
            aria-label={`Platform for ${label}`}
            value={platform ?? ''}
            onChange={(event) => choosePlatform(event.currentTarget.value || null)}
          >
            <option value="">Platform</option>
            {platforms.map((name) => (
              <option key={name}>{name}</option>
            ))}
          </select>
        )}
        <input
          className={classes.hours}
          aria-label={`Hours for ${label}`}
          aria-invalid={hoursAreWrong}
          inputMode="numeric"
          autoComplete="off"
          placeholder="Hours"
          value={hoursText}
          onChange={(event) => setHoursText(event.currentTarget.value.trim())}
          onBlur={() => saveIfChanged({})}
          onKeyDown={moveOnEnter}
        />
      </div>
      <span className={classes.status} role="status">
        {hoursAreWrong ? `Use a whole number from 1 to ${mostHours.toLocaleString()}` : saveStatus(save)}
      </span>
    </li>
  );
}

function saveStatus({ isPending, isSuccess, error }: { isPending: boolean; isSuccess: boolean; error: Error | null }) {
  if (error) {
    return `Not saved: ${error.message}`;
  }

  if (isPending) {
    return 'Saving…';
  }

  return isSuccess ? 'Saved' : '';
}
