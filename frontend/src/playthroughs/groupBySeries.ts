import type { Playthrough } from '../api/Playthrough';
import type { PlaythroughGroup } from './PlaythroughGroup';

export const otherGames = 'Other games';

/** A series gets a group once the whole list has two of its games. The rest share one group at the end. */
export function groupBySeries(visible: Playthrough[], everything: Playthrough[]): PlaythroughGroup[] {
  const gamesInSeries = Map.groupBy(everything, ({ game }) => game.series);

  const hasGroup = (series: string | null) =>
    series !== null && new Set(gamesInSeries.get(series)?.map(({ game }) => game.id)).size > 1;

  const others = visible.filter(({ game }) => !hasGroup(game.series));
  const grouped = Map.groupBy(
    visible.filter(({ game }) => hasGroup(game.series)),
    ({ game }) => game.series ?? '',
  );

  const groups = [...grouped]
    .map(([title, playthroughs]) => ({ title, playthroughs }))
    .sort((first, second) => first.title.localeCompare(second.title));

  return others.length > 0 ? [...groups, { title: otherGames, playthroughs: others }] : groups;
}
