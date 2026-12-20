import type { Playthrough } from '../api/Playthrough';

export type PlaythroughStatus = 'Completed' | 'Playing' | 'No dates';

export function playthroughStatus({ startedOn, completedOn, playedYear }: Playthrough): PlaythroughStatus {
  if (completedOn || playedYear) {
    return 'Completed';
  }

  return startedOn ? 'Playing' : 'No dates';
}
