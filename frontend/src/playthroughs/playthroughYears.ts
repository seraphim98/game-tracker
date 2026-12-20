import type { Playthrough } from '../api/Playthrough';

/** The years a playthrough is known to have started, finished or happened in. */
export function playthroughYears({ startedOn, completedOn, playedYear }: Playthrough): string[] {
  const years = [startedOn?.slice(0, 4), completedOn?.slice(0, 4), playedYear?.toString()];
  return [...new Set(years.filter((year) => year !== undefined))];
}
