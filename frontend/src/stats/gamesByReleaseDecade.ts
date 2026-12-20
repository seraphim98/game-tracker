import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';
import { countDifferentGames } from './countDifferentGames';
import { fillGaps } from './fillGaps';

export function gamesByReleaseDecade(playthroughs: Playthrough[]): Count[] {
  const decades = countDifferentGames(playthroughs, ({ releaseYear }) =>
    releaseYear === null ? [] : [String(Math.floor(releaseYear / 10) * 10)],
  );

  return fillGaps(decades, 10).map(({ label, count }) => ({ label: `${label}s`, count }));
}
