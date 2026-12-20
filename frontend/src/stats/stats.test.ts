import { describe, expect, it } from 'vitest';

import type { Game } from '../api/Game';
import type { Playthrough } from '../api/Playthrough';
import { playthroughOf } from '../testing/samples';
import { ageWhenPlayed } from './ageWhenPlayed';
import type { Count } from './Count';
import { countDifferentGames } from './countDifferentGames';
import { gamesByReleaseDecade } from './gamesByReleaseDecade';
import { headlines } from './headlines';
import { playthroughsByYear } from './playthroughsByYear';

function played(name: string, year: number | null, details: Partial<Game> = {}): Playthrough {
  const playthrough = playthroughOf(name, { playedYear: year });
  return { ...playthrough, game: { ...playthrough.game, ...details } };
}

const pairs = (counts: Count[]) => counts.map(({ label, count }) => [label, count]);

describe('countDifferentGames', () => {
  it('counts each game once under each label, most first, then by name', () => {
    const list = [
      played('Halo', 2020, { genres: ['Shooter'] }),
      played('Halo', 2021, { genres: ['Shooter'] }),
      played('Portal', 2020, { genres: ['Shooter', 'Puzzle'] }),
      played('Forza', 2020, { genres: ['Racing'] }),
      played('Unknown', 2020, { genres: [] }),
    ];

    expect(pairs(countDifferentGames(list, ({ genres }) => genres))).toEqual([
      ['Shooter', 2],
      ['Puzzle', 1],
      ['Racing', 1],
    ]);
  });
});

describe('playthroughsByYear', () => {
  it('counts replays, shows empty years as zero, and leaves out unknown years', () => {
    const list = [
      played('Halo', 2022),
      played('Halo', 2019),
      playthroughOf('Reach', { startedOn: '2019-12-30', completedOn: '2020-01-02' }),
      played('Undated', null),
    ];

    expect(pairs(playthroughsByYear(list))).toEqual([
      ['2019', 2],
      ['2020', 0],
      ['2021', 0],
      ['2022', 1],
    ]);
  });

  it('is empty without any years', () => {
    expect(playthroughsByYear([played('Undated', null)])).toEqual([]);
  });
});

describe('gamesByReleaseDecade', () => {
  it('counts different games, with empty decades as zero', () => {
    const list = [
      played('Tetris', 2020, { releaseYear: 1989 }),
      played('Tetris', 2021, { releaseYear: 1989 }),
      played('Halo', 2020, { releaseYear: 2001 }),
      played('Portal', 2020, { releaseYear: 2000 }),
      played('Unknown', 2020, { releaseYear: null }),
    ];

    expect(pairs(gamesByReleaseDecade(list))).toEqual([
      ['1980s', 1],
      ['1990s', 0],
      ['2000s', 2],
    ]);
  });
});

describe('ageWhenPlayed', () => {
  it.each([
    [2009, 'Year of release'],
    [2010, 'Year of release'],
    [2011, '1–2 years'],
    [2012, '1–2 years'],
    [2013, '3–5 years'],
    [2015, '3–5 years'],
    [2016, '6–10 years'],
    [2020, '6–10 years'],
    [2021, 'Over 10 years'],
  ])('puts a 2010 game played in %i under %s', (year, expected) => {
    const counts = ageWhenPlayed([played('Reach', year, { releaseYear: 2010 })]);
    expect(counts.filter(({ count }) => count > 0)).toEqual([{ label: expected, count: 1 }]);
  });

  it('leaves out games with an unknown year', () => {
    const list = [played('Undated', null), played('Unreleased', 2020, { releaseYear: null })];
    expect(ageWhenPlayed(list).every(({ count }) => count === 0)).toBe(true);
  });
});

describe('headlines', () => {
  it('counts games, replays and what is being played, and finds the latest busiest year', () => {
    const list = [
      played('Halo', 2019),
      played('Halo', 2021),
      played('Portal', 2021),
      played('Celeste', 2019),
      playthroughOf('Hades', { startedOn: '2023-01-01' }),
    ];

    expect(headlines(list)).toEqual({
      games: 4,
      replays: 1,
      playing: 1,
      busiestYear: { label: '2021', count: 2 },
    });
  });

  it('has no busiest year without dates', () => {
    expect(headlines([played('Undated', null)]).busiestYear).toBeNull();
  });
});
