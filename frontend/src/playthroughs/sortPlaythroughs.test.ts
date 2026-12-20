import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import type { SortOrder } from './ListOptions';
import { sortPlaythroughs } from './sortPlaythroughs';

const list = [
  playthroughOf('No dates'),
  playthroughOf('game 10', { playedYear: 2019 }),
  playthroughOf('Game 2', { playedYear: 2019 }),
  playthroughOf('June 2019', { startedOn: '2019-06-01' }),
  playthroughOf('Finished 2024', { completedOn: '2024-01-01' }),
];

it.each<[SortOrder, string[]]>([
  ['newest', ['Finished 2024', 'June 2019', 'Game 2', 'game 10', 'No dates']],
  ['oldest', ['Game 2', 'game 10', 'June 2019', 'Finished 2024', 'No dates']],
  ['name', ['Finished 2024', 'Game 2', 'game 10', 'June 2019', 'No dates']],
])('sorts by %s', (order, expected) => {
  expect(sortPlaythroughs(list, order).map(({ game }) => game.name)).toEqual(expected);
});
