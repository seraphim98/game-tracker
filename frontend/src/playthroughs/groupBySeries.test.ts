import { expect, it } from 'vitest';

import type { Playthrough } from '../api/Playthrough';
import { playthroughOf } from '../testing/samples';
import { groupBySeries } from './groupBySeries';

const portal2 = playthroughOf('Portal 2', {}, 'Portal');
const portal = playthroughOf('Portal', {}, 'Portal');
const halo = playthroughOf('Halo', {}, 'Halo');
const haloAgain = { ...halo, id: 'replay' };
const tetris = playthroughOf('Tetris');
const everything = [portal2, tetris, halo, portal, haloAgain];

const summary = (visible: Playthrough[]) =>
  groupBySeries(visible, everything).map(({ title, playthroughs }) => [title, playthroughs.map(({ game }) => game.name)]);

it('groups series with more than one game, keeping their order', () => {
  expect(summary(everything)).toEqual([
    ['Portal', ['Portal 2', 'Portal']],
    ['Other games', ['Tetris', 'Halo', 'Halo']],
  ]);
});

it('keeps a series together when a filter leaves one of its games', () => {
  expect(summary([portal])).toEqual([['Portal', ['Portal']]]);
});

it('has no groups when nothing is visible', () => {
  expect(summary([])).toEqual([]);
});
