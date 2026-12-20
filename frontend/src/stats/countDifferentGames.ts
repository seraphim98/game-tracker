import type { Game } from '../api/Game';
import type { Playthrough } from '../api/Playthrough';
import type { Count } from './Count';

/** Counts games under each of their labels, most first. Replays of a game count once. */
export function countDifferentGames(playthroughs: Playthrough[], labelsOf: (game: Game) => string[]): Count[] {
  const games = new Map(playthroughs.map(({ game }) => [game.id, game]));
  const counts = new Map<string, number>();

  for (const game of games.values()) {
    for (const label of labelsOf(game)) {
      counts.set(label, (counts.get(label) ?? 0) + 1);
    }
  }

  return [...counts]
    .map(([label, count]) => ({ label, count }))
    .sort((first, second) => second.count - first.count || first.label.localeCompare(second.label));
}
