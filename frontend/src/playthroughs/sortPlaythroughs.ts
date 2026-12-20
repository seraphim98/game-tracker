import type { Playthrough } from '../api/Playthrough';
import type { SortOrder } from './ListOptions';

export function sortPlaythroughs(playthroughs: Playthrough[], order: SortOrder): Playthrough[] {
  return playthroughs.toSorted((first, second) => {
    if (order === 'name') {
      return compareNames(first, second);
    }

    const firstWhen = whenPlayed(first);
    const secondWhen = whenPlayed(second);

    if (firstWhen === secondWhen) {
      return compareNames(first, second);
    }

    if (firstWhen === '' || secondWhen === '') {
      return firstWhen === '' ? 1 : -1;
    }

    const oldestFirst = firstWhen < secondWhen ? -1 : 1;
    return order === 'oldest' ? oldestFirst : -oldestFirst;
  });
}

function whenPlayed({ startedOn, completedOn, playedYear }: Playthrough): string {
  return startedOn ?? completedOn ?? playedYear?.toString() ?? '';
}

function compareNames(first: Playthrough, second: Playthrough): number {
  return first.game.name.localeCompare(second.game.name, undefined, { numeric: true, sensitivity: 'base' });
}
