import { expect, it } from 'vitest';

import { completedCeleste } from '../testing/samples';
import { playthroughStatus } from './playthroughStatus';

it.each([
  ['2024-01-05', '2024-02-10', null, 'finished'],
  [null, '2024-02-10', null, 'finished'],
  ['2024-01-05', null, null, 'playing'],
  [null, null, 2019, 'finished'],
  [null, null, null, 'unknown'],
] as const)('started %s, completed %s, played in %s is %s', (startedOn, completedOn, playedYear, expected) => {
  expect(playthroughStatus({ ...completedCeleste, startedOn, completedOn, playedYear })).toBe(expected);
});
