import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { groupByYear } from './groupByYear';
import type { SortOrder } from './ListOptions';

const list = [
  playthroughOf('Undated'),
  playthroughOf('Across new year', { startedOn: '2023-12-20', completedOn: '2024-01-05' }),
  playthroughOf('Just a year', { playedYear: 2024 }),
  playthroughOf('Only finished', { completedOn: '2024-03-01' }),
];

const in2023 = ['2023', ['Across new year']];
const in2024 = ['2024', ['Just a year', 'Only finished']];
const undated = ['No dates', ['Undated']];

it.each<[SortOrder, unknown[]]>([
  ['newest', [in2024, in2023, undated]],
  ['name', [in2024, in2023, undated]],
  ['oldest', [in2023, in2024, undated]],
])('groups by year when sorted by %s', (order, expected) => {
  const groups = groupByYear(list, order);
  expect(groups.map(({ title, playthroughs }) => [title, playthroughs.map(({ game }) => game.name)])).toEqual(expected);
});
