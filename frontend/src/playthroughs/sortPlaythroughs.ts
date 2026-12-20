import type { Playthrough } from '../api/Playthrough';
import { earliestKnownDate } from './earliestKnownDate';
import type { SortOrder } from './ListOptions';

export function sortPlaythroughs(playthroughs: Playthrough[], order: SortOrder): Playthrough[] {
  return playthroughs.toSorted((first, second) => {
    if (order === 'name') {
      return compareNames(first, second);
    }

    const firstWhen = earliestKnownDate(first);
    const secondWhen = earliestKnownDate(second);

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

function compareNames(first: Playthrough, second: Playthrough): number {
  return first.game.name.localeCompare(second.game.name, undefined, { numeric: true, sensitivity: 'base' });
}
