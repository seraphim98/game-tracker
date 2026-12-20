import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { playthroughYears } from './playthroughYears';

it.each([
  ['dates across a new year', { startedOn: '2023-12-20', completedOn: '2024-01-05' }, ['2023', '2024']],
  ['dates in one year', { startedOn: '2024-01-01', completedOn: '2024-01-05' }, ['2024']],
  ['just a year', { playedYear: 2019 }, ['2019']],
  ['nothing', {}, []],
])('finds the years for %s', (_name, when, expected) => {
  expect(playthroughYears(playthroughOf('Halo', when))).toEqual(expected);
});
