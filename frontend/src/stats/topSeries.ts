import type { Playthrough } from '../api/Playthrough';
import { groupBySeries, otherGames } from '../playthroughs/groupBySeries';
import type { PlaythroughGroup } from '../playthroughs/PlaythroughGroup';

const mostShown = 10;

/** Most games first, then by name. Uses the same series as the library's "By series" view. */
export function topSeries(shown: Playthrough[], everything: Playthrough[]): PlaythroughGroup[] {
  return groupBySeries(shown, everything)
    .filter(({ title }) => title !== otherGames)
    .sort((first, second) => second.playthroughs.length - first.playthroughs.length)
    .slice(0, mostShown);
}
