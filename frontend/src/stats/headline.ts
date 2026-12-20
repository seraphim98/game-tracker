import type { Playthrough } from '../api/Playthrough';
import { gamesByGenre, hoursByGenre } from '../genres/genreTotals';

export function headline(playthroughs: Playthrough[]): string {
  const [longest] = hoursByGenre(playthroughs);

  if (longest) {
    const hours = playthroughs.reduce((total, playthrough) => total + (playthrough.hours ?? 0), 0);
    return `${longest.label} took ${Math.round((longest.count / hours) * 100)}% of your hours`;
  }

  const [mostPlayed] = gamesByGenre(playthroughs);
  return mostPlayed ? `${mostPlayed.label} is your most played genre` : 'Your stats';
}
