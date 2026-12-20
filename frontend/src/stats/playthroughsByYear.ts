import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';
import { fillGaps } from './fillGaps';
import { yearPlayed } from './yearPlayed';

/** Counts replays too, as they were also played that year. */
export function playthroughsByYear(playthroughs: Playthrough[]): Count[] {
  const byYear = Map.groupBy(playthroughs, yearPlayed);
  byYear.delete(null);

  return fillGaps(
    [...byYear].map(([year, inYear]) => ({ label: String(year), count: inYear.length })),
    1,
  );
}
