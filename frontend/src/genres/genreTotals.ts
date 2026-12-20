import type { Playthrough } from '../api/Playthrough';
import type { Count } from '../stats/Count';
import { totalsByLabel } from '../stats/totalsByLabel';

const genresOf = ({ game }: Playthrough) => game.genres;

export function gamesByGenre(playthroughs: Playthrough[]): Count[] {
  return totalsByLabel(playthroughs, genresOf, () => 1);
}

export function hoursByGenre(playthroughs: Playthrough[]): Count[] {
  return totalsByLabel(playthroughs, genresOf, ({ hours }) => hours ?? 0);
}
