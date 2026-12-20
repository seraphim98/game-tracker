import { expect, it } from 'vitest';

import { isValidHours } from './isValidHours';

it.each([
  ['1', true],
  ['10000', true],
  ['0', false],
  ['10001', false],
  ['1.5', false],
  ['-3', false],
  ['lots', false],
])('%s is %s', (text, expected) => {
  expect(isValidHours(text)).toBe(expected);
});
