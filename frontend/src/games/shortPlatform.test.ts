import { expect, it } from 'vitest';

import { shortPlatform } from './shortPlatform';

it.each([
  ['PC (Microsoft Windows)', 'PC'],
  ['PlayStation 5', 'PS5'],
  ['Xbox Series X|S', 'Xbox Series X|S'],
])('shows %s as %s', (name, expected) => {
  expect(shortPlatform(name)).toBe(expected);
});
