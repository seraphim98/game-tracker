import type { Playthrough } from '../api/Playthrough';
import type { SortOrder } from './LibraryOptions';
import { playthroughStatus } from './playthroughStatus';

type Comparison = (first: Playthrough, second: Playthrough) => number;

export function sortPlaythroughs(playthroughs: Playthrough[], order: SortOrder): Playthrough[] {
  const compare = comparisons[order];
  return playthroughs.toSorted((first, second) => compare(first, second) || byName(first, second));
}

const byName: Comparison = (first, second) =>
  first.game.name.localeCompare(second.game.name, undefined, { numeric: true, sensitivity: 'base' });

const comparisons: Record<SortOrder, Comparison> = {
  newest: (first, second) => undatedLast(first, second) || recency(second).localeCompare(recency(first)),
  oldest: (first, second) => undatedLast(first, second) || recency(first).localeCompare(recency(second)),
  longest: (first, second) => (second.hours ?? 0) - (first.hours ?? 0),
  name: byName,
};

/** Sorts as text. Games still being played count as the most recent. */
function recency(playthrough: Playthrough): string {
  const { startedOn, completedOn, playedYear } = playthrough;

  if (playthroughStatus(playthrough) === 'playing') {
    return `playing ${startedOn}`;
  }

  return completedOn ?? playedYear?.toString() ?? '';
}

function undatedLast(first: Playthrough, second: Playthrough): number {
  return Number(playthroughStatus(first) === 'unknown') - Number(playthroughStatus(second) === 'unknown');
}
