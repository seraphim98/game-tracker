import type { Playthrough } from '../api/Playthrough';
import type { Count } from '../stats/Count';
import { groupingYear } from './groupingYear';

/** A view is a year, such as "2026", or one of these. */
export const allYears = 'all';
export const bySeries = 'series';
export const noDates = 'undated';

const titles: Record<string, string> = { [allYears]: 'All years', [bySeries]: 'By series', [noDates]: 'No dates' };

export function viewTitle(view: string): string {
  return titles[view] ?? view;
}

/** Newest first. */
export function gamesByYear(playthroughs: Playthrough[]): Count[] {
  return [...Map.groupBy(playthroughs, groupingYear)]
    .filter(([year]) => year !== '')
    .map(([year, inYear]) => ({ label: year, count: inYear.length }))
    .sort((first, second) => second.label.localeCompare(first.label));
}

export function playthroughsIn(view: string, playthroughs: Playthrough[]): Playthrough[] {
  if (view === allYears || view === bySeries) {
    return playthroughs;
  }

  const year = view === noDates ? '' : view;
  return playthroughs.filter((playthrough) => groupingYear(playthrough) === year);
}

/** Views with nothing in them are left out. */
export function availableViews(playthroughs: Playthrough[]): Count[] {
  const undated = playthroughsIn(noDates, playthroughs).length;

  return [
    ...gamesByYear(playthroughs),
    ...(undated > 0 ? [{ label: noDates, count: undated }] : []),
    { label: allYears, count: playthroughs.length },
    { label: bySeries, count: playthroughs.length },
  ];
}
