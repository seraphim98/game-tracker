import type { Playthrough } from '../api/Playthrough';

/** As YYYY-MM-DD or YYYY, or "" when nothing is. It decides the list's order. */
export function earliestKnownDate({ startedOn, completedOn, playedYear }: Playthrough): string {
  return startedOn ?? completedOn ?? playedYear?.toString() ?? '';
}
