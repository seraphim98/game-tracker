import type { Playthrough } from '../api/Playthrough';

export const playthroughStatuses = ['Completed', 'Playing', 'No dates'] as const;

export type PlaythroughStatus = (typeof playthroughStatuses)[number];

export function playthroughStatus({ startedOn, completedOn, playedYear }: Playthrough): PlaythroughStatus {
  if (completedOn || playedYear) {
    return 'Completed';
  }

  return startedOn ? 'Playing' : 'No dates';
}
