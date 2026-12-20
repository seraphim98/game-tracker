import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { topSeries } from './topSeries';

const halo = playthroughOf('Halo', {}, 'Halo');
const reach = playthroughOf('Reach', {}, 'Halo');
const portal = playthroughOf('Portal', {}, 'Portal');
const portal2 = playthroughOf('Portal 2', {}, 'Portal');
const fable = playthroughOf('Fable', {}, 'Fable');
const tetris = playthroughOf('Tetris');
const everything = [halo, portal, portal2, reach, fable, tetris];

const countsOf = (...args: Parameters<typeof topSeries>) =>
  topSeries(...args).map(({ title, playthroughs }) => [title, playthroughs.length]);

it('leaves out games with no series, and series with only one game', () => {
  expect(countsOf(everything, everything)).toEqual([
    ['Halo', 2],
    ['Portal', 2],
  ]);
});

it('counts only the games shown, most first', () => {
  expect(countsOf([halo, portal, portal2, fable], everything)).toEqual([
    ['Portal', 2],
    ['Halo', 1],
  ]);
});

it('counts replays, but a replay alone does not make a series', () => {
  const replay = { ...fable, id: 'replay' };
  const haloAgain = { ...halo, id: 'halo-again' };
  const list = [...everything, replay, haloAgain];

  expect(countsOf(list, list)).toEqual([
    ['Halo', 3],
    ['Portal', 2],
  ]);
});

it('stops at ten', () => {
  const list = Array.from({ length: 24 }, (_, i) => playthroughOf(`Game ${i}`, {}, `Series ${i % 12}`));
  expect(topSeries(list, list)).toHaveLength(10);
});
