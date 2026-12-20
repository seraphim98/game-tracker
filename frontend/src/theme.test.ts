import { luminance } from '@mantine/core';
import { expect, it } from 'vitest';

import { colours } from './theme';

function contrast(first: string, second: string): number {
  const [darker, lighter] = [luminance(first), luminance(second)].sort((a, b) => a - b) as [number, number];
  return (lighter + 0.05) / (darker + 0.05);
}

it.each([
  ['text on linen', colours.ink, colours.linen, 4.5],
  ['quiet text on linen', colours.mutedOnLinen, colours.linen, 4.5],
  ['an inactive page link', colours.ink, colours.linenDark, 4.5],
  ['text on ink', colours.linen, colours.ink, 4.5],
  ['quiet text on ink', colours.mutedOnInk, colours.ink, 4.5],
  ['text on green', colours.onGreen, colours.green, 4.5],
  ['text on honey', colours.onHoney, colours.honey, 4.5],
  ['the keyboard focus ring on linen', colours.cinnamon, colours.linen, 3],
  ['the keyboard focus ring on ink', colours.honey, colours.ink, 3],
])('can be seen: %s', (_name, foreground, background, least) => {
  expect(contrast(foreground, background)).toBeGreaterThanOrEqual(least);
});
