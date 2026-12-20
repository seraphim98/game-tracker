import type { Playthrough } from '../api/Playthrough';
import { playthroughStatus } from '../playthroughs/playthroughStatus';
import type { Count } from './Count';
import { playthroughsByYear } from './playthroughsByYear';

export interface Headlines {
  games: number;
  replays: number;
  playing: number;
  /** The latest one, if years are tied. */
  busiestYear: Count | null;
}

export function headlines(playthroughs: Playthrough[]): Headlines {
  const games = new Set(playthroughs.map(({ game }) => game.id)).size;
  const years = playthroughsByYear(playthroughs);
  const mostInAYear = Math.max(...years.map(({ count }) => count));

  return {
    games,
    replays: playthroughs.length - games,
    playing: playthroughs.filter((playthrough) => playthroughStatus(playthrough) === 'Playing').length,
    busiestYear: years.findLast(({ count }) => count === mostInAYear) ?? null,
  };
}
