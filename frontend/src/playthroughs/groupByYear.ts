import type { Playthrough } from '../api/Playthrough';
import type { SortOrder } from './ListOptions';
import type { PlaythroughGroup } from './PlaythroughGroup';
import { earliestKnownDate } from './earliestKnownDate';

export const noDates = 'No dates';

/** Uses the year a playthrough started, if known. Newest year first, unless the list is sorted oldest first. */
export function groupByYear(playthroughs: Playthrough[], order: SortOrder): PlaythroughGroup[] {
  const years = Map.groupBy(playthroughs, (playthrough) => earliestKnownDate(playthrough).slice(0, 4));
  const undated = years.get('');
  years.delete('');

  const groups = [...years]
    .map(([title, inYear]) => ({ title, playthroughs: inYear }))
    .sort((first, second) => (order === 'oldest' ? 1 : -1) * first.title.localeCompare(second.title));

  return undated ? [...groups, { title: noDates, playthroughs: undated }] : groups;
}
