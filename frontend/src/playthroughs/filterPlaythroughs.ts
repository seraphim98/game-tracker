import type { Playthrough } from '../api/Playthrough';
import type { ListOptions } from './ListOptions';
import { playthroughStatus } from './playthroughStatus';
import { playthroughYears } from './playthroughYears';

export function filterPlaythroughs(
  playthroughs: Playthrough[],
  { search, status, year }: Pick<ListOptions, 'search' | 'status' | 'year'>,
): Playthrough[] {
  const wanted = simplify(search.trim());

  return playthroughs.filter(
    (playthrough) =>
      simplify(`${playthrough.game.name}\n${playthrough.game.series ?? ''}`).includes(wanted) &&
      (status === null || playthroughStatus(playthrough) === status) &&
      (year === null || playthroughYears(playthrough).includes(year)),
  );
}

/** Ignores capitals and accents, so "pokemon" finds "Pokémon". */
function simplify(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
