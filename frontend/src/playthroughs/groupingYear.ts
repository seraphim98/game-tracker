import type { Playthrough } from '../api/Playthrough';

/** The one year a playthrough is listed under: when it started, if known. It is "" when no year is known. */
export function groupingYear({ startedOn, completedOn, playedYear }: Playthrough): string {
  return (startedOn ?? completedOn)?.slice(0, 4) ?? playedYear?.toString() ?? '';
}
