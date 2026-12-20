import { expect, it } from 'vitest';

import type { Playthrough } from '../api/Playthrough';
import { playthroughOf } from '../testing/samples';
import { filterPlaythroughs } from './filterPlaythroughs';
import { defaultLibraryOptions, type LibraryOptions } from './LibraryOptions';

function withGenres(playthrough: Playthrough, genres: string[]): Playthrough {
  return { ...playthrough, game: { ...playthrough.game, genres } };
}

const list = [
  withGenres(playthroughOf('Halo 3', { playedYear: 2019 }, 'Halo'), ['Shooter']),
  withGenres(playthroughOf('Reach', { startedOn: '2024-01-05' }, 'Halo'), ['Shooter', 'Adventure']),
  withGenres(playthroughOf('Pokémon Red', { startedOn: '2024-03-01' }), ['Adventure']),
  withGenres(playthroughOf('Portal'), []),
];

it.each<[string, Partial<LibraryOptions>, string[]]>([
  ['nothing', {}, ['Halo 3', 'Reach', 'Pokémon Red', 'Portal']],
  ['a name or series, in any case', { search: ' HALO ' }, ['Halo 3', 'Reach']],
  ['a name without its accents', { search: 'pokemon' }, ['Pokémon Red']],
  ['finished', { status: 'finished' }, ['Halo 3']],
  ['playing', { status: 'playing' }, ['Reach', 'Pokémon Red']],
  ['any of its genres', { genre: 'Adventure' }, ['Reach', 'Pokémon Red']],
  ['everything together', { search: 'halo', genre: 'Adventure', status: 'playing' }, ['Reach']],
  ['something missing', { search: 'zelda' }, []],
])('filters by %s', (_name, options, expected) => {
  const found = filterPlaythroughs(list, { ...defaultLibraryOptions, ...options });
  expect(found.map(({ game }) => game.name)).toEqual(expected);
});
