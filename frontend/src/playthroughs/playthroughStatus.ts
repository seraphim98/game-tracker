import type { Playthrough } from '../api/Playthrough';

export type PlaythroughStatus = 'finished' | 'playing' | 'unknown';

export function playthroughStatus({ startedOn, completedOn, playedYear }: Playthrough): PlaythroughStatus {
  if (completedOn || playedYear) {
    return 'finished';
  }

  return startedOn ? 'playing' : 'unknown';
}
