import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { allYears, availableViews, bySeries, noDates, playthroughsIn } from './libraryViews';

const halo = playthroughOf('Halo', { playedYear: 2019 });
const reach = playthroughOf('Reach', { startedOn: '2024-12-30', completedOn: '2025-01-02' });
const portal = playthroughOf('Portal', { completedOn: '2024-03-01' });
const undated = playthroughOf('Undated');
const everything = [halo, reach, portal, undated];

it('offers each year, newest first, then the rest', () => {
  expect(availableViews(everything).map(({ label, count }) => [label, count])).toEqual([
    ['2024', 2],
    ['2019', 1],
    [noDates, 1],
    [allYears, 4],
    [bySeries, 4],
  ]);
});

it('only offers games without dates when there are some', () => {
  expect(availableViews([halo]).map(({ label }) => label)).not.toContain(noDates);
});

it.each([
  ['2024', [reach, portal]],
  [noDates, [undated]],
  [allYears, everything],
  [bySeries, everything],
])('finds the games in %s', (view, expected) => {
  expect(playthroughsIn(view, everything)).toEqual(expected);
});
