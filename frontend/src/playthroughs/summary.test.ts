import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { summary } from './summary';

const halo = playthroughOf('Halo', { hours: 11 });
const portal = playthroughOf('Portal');

it.each([
  ['hours that are known', [halo, portal], null, '2 games, 11 hours'],
  ['no hours', [portal], null, '1 game'],
  ['a genre', [halo], 'Shooter', 'Shooter: 1 game, 11 hours'],
])('describes a list with %s', (_name, playthroughs, genre, expected) => {
  expect(summary(playthroughs, genre)).toBe(expected);
});
