import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import type { SortOrder } from './LibraryOptions';
import { sortPlaythroughs } from './sortPlaythroughs';

const list = [
  playthroughOf('No dates', { hours: 5 }),
  playthroughOf('game 10', { playedYear: 2019 }),
  playthroughOf('Game 2', { playedYear: 2019, hours: 30 }),
  playthroughOf('June 2019', { startedOn: '2018-01-01', completedOn: '2019-06-01' }),
  playthroughOf('Finished 2024', { completedOn: '2024-01-01', hours: 100 }),
  playthroughOf('Playing', { startedOn: '2023-01-01' }),
];

it.each<[SortOrder, string[]]>([
  ['newest', ['Playing', 'Finished 2024', 'June 2019', 'Game 2', 'game 10', 'No dates']],
  ['oldest', ['Game 2', 'game 10', 'June 2019', 'Finished 2024', 'Playing', 'No dates']],
  ['longest', ['Finished 2024', 'Game 2', 'No dates', 'game 10', 'June 2019', 'Playing']],
  ['name', ['Finished 2024', 'Game 2', 'game 10', 'June 2019', 'No dates', 'Playing']],
])('sorts by %s', (order, expected) => {
  expect(sortPlaythroughs(list, order).map(({ game }) => game.name)).toEqual(expected);
});
