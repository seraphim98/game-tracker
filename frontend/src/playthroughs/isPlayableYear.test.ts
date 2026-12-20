import { expect, it } from 'vitest';

import { isPlayableYear } from './isPlayableYear';

it.each([
  ['1949', false],
  ['1950', true],
  ['2026', true],
  ['2027', false],
  ['201', false],
  ['2019.5', false],
])('%s is playable in 2026: %s', (text, expected) => {
  expect(isPlayableYear(text, 2026)).toBe(expected);
});
