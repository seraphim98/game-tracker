import type { Playthrough } from '../api/Playthrough';
import type { LibraryOptions } from './LibraryOptions';
import { playthroughStatus } from './playthroughStatus';

export function filterPlaythroughs(
  playthroughs: Playthrough[],
  { search, genre, status }: Pick<LibraryOptions, 'search' | 'genre' | 'status'>,
): Playthrough[] {
  const wanted = simplify(search.trim());

  return playthroughs.filter(
    (playthrough) =>
      simplify(`${playthrough.game.name}\n${playthrough.game.series ?? ''}`).includes(wanted) &&
      (genre === null || playthrough.game.genres.includes(genre)) &&
      (status === 'any' || playthroughStatus(playthrough) === status),
  );
}

/** Ignores capitals and accents, so "pokemon" finds "Pokémon". */
function simplify(text: string): string {
  return text.normalize('NFD').replace(/\p{Diacritic}/gu, '').toLowerCase();
}
