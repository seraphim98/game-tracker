import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { groupingYear } from './groupingYear';

it.each([
  ['across new year', { startedOn: '2023-12-20', completedOn: '2024-01-05' }, '2023'],
  ['only a finish', { completedOn: '2024-03-01' }, '2024'],
  ['just a year', { playedYear: 2019 }, '2019'],
  ['nothing', {}, ''],
])('with %s', (_name, when, expected) => {
  expect(groupingYear(playthroughOf('Halo', when))).toBe(expected);
});
