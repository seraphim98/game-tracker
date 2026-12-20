import { expect, it } from 'vitest';

import { countOf } from './countOf';

it.each([
  [0, '0 games'],
  [1, '1 game'],
  [2, '2 games'],
])('writes %i as %s', (count, expected) => {
  expect(countOf(count, 'game')).toBe(expected);
});
