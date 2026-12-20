import { describe, expect, it } from 'vitest';

import type { Playthrough } from '../api/Playthrough';
import { playthroughOf } from '../testing/samples';
import type { Count } from './Count';
import { headline } from './headline';
import { largestSlices } from './largestSlices';
import { lengthSlices } from './lengthSlices';
import { totalsByLabel } from './totalsByLabel';

function game(name: string, genres: string[], hours: number | null = null): Playthrough {
  const playthrough = playthroughOf(name, { hours });
  return { ...playthrough, game: { ...playthrough.game, genres } };
}

const genresOf = ({ game }: Playthrough) => game.genres;
const pairs = (counts: Count[]) => counts.map(({ label, count }) => [label, count]);

describe('totalsByLabel', () => {
  it('adds up each label, largest first, then by name, without zeros', () => {
    const list = [game('Halo', ['Shooter'], 10), game('Portal', ['Shooter', 'Puzzle'], 5), game('Forza', ['Racing'])];

    expect(pairs(totalsByLabel(list, genresOf, () => 1))).toEqual([
      ['Shooter', 2],
      ['Puzzle', 1],
      ['Racing', 1],
    ]);
    expect(pairs(totalsByLabel(list, genresOf, ({ hours }) => hours ?? 0))).toEqual([
      ['Shooter', 15],
      ['Puzzle', 5],
    ]);
  });
});

describe('largestSlices', () => {
  it('shows four labels as they are', () => {
    const list = ['A', 'B', 'C', 'D'].map((genre) => game(genre, [genre]));
    expect(pairs(largestSlices(list, genresOf))).toEqual([
      ['A', 1],
      ['B', 1],
      ['C', 1],
      ['D', 1],
    ]);
  });

  it('combines the rest past four, counting each game once', () => {
    const list = [
      game('1', ['A', 'B', 'C']),
      game('2', ['A', 'B', 'C']),
      game('3', ['A', 'D', 'E']),
      game('4', ['E']),
    ];
    list.push(game('5', ['A', 'B', 'C']));

    expect(pairs(largestSlices(list, genresOf))).toEqual([
      ['A', 4],
      ['B', 3],
      ['C', 3],
      ['Everything else', 2],
    ]);
  });
});

describe('lengthSlices', () => {
  it.each([
    [9, 'Under 10 hours'],
    [10, '10 to 29 hours'],
    [29, '10 to 29 hours'],
    [30, '30 to 49 hours'],
    [49, '30 to 49 hours'],
    [50, '50 or more'],
  ])('puts %i hours under %s', (hours, expected) => {
    const slices = lengthSlices([game('Halo', [], hours), game('Unknown', [])]);
    expect(slices).toHaveLength(4);
    expect(slices.filter(({ count }) => count > 0)).toEqual([{ label: expected, count: 1 }]);
  });
});

describe('headline', () => {
  it.each([
    ['hours', [game('Halo', ['Shooter'], 30), game('Portal', ['Puzzle'], 60)], 'Puzzle took 67% of your hours'],
    ['genres but no hours', [game('Halo', ['Shooter'])], 'Shooter is your most played genre'],
    ['neither', [game('Halo', [])], 'Your stats'],
  ])('works with %s', (_name, list, expected) => {
    expect(headline(list)).toBe(expected);
  });
});
