import type { Playthrough } from '../api/Playthrough';
import { earliestKnownDate } from '../playthroughs/earliestKnownDate';

/** The same year the list puts it under. */
export function yearPlayed(playthrough: Playthrough): number | null {
  const date = earliestKnownDate(playthrough);
  return date === '' ? null : Number(date.slice(0, 4));
}
