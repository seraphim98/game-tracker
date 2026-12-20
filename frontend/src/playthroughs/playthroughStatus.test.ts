import { expect, it } from 'vitest';

import { completedCeleste } from '../testing/samples';
import { playthroughStatus } from './playthroughStatus';

it.each([
  ['2024-01-05', '2024-02-10', null, 'Completed'],
  [null, '2024-02-10', null, 'Completed'],
  ['2024-01-05', null, null, 'Playing'],
  [null, null, 2019, 'Completed'],
  [null, null, null, 'No dates'],
] as const)('started %s, completed %s, played in %s is %s', (startedOn, completedOn, playedYear, expected) => {
  expect(playthroughStatus({ ...completedCeleste, startedOn, completedOn, playedYear })).toBe(expected);
});
