import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { filterPlaythroughs } from './filterPlaythroughs';
import { defaultListOptions, type ListOptions } from './ListOptions';

const list = [
  playthroughOf('Halo 3', { playedYear: 2019 }, 'Halo'),
  playthroughOf('Reach', { startedOn: '2023-12-20', completedOn: '2024-01-05' }, 'Halo'),
  playthroughOf('Pokémon Red', { startedOn: '2024-03-01' }),
  playthroughOf('Portal'),
];

it.each<[string, Partial<ListOptions>, string[]]>([
  ['nothing', {}, ['Halo 3', 'Reach', 'Pokémon Red', 'Portal']],
  ['a name or series, in any case', { search: ' HALO ' }, ['Halo 3', 'Reach']],
  ['a name without its accents', { search: 'pokemon' }, ['Pokémon Red']],
  ['a status', { status: 'Completed' }, ['Halo 3', 'Reach']],
  ['a year that was only started in', { year: '2023' }, ['Reach']],
  ['everything together', { search: 'halo', status: 'Completed', year: '2019' }, ['Halo 3']],
  ['something missing', { search: 'zelda' }, []],
])('filters by %s', (_name, options, expected) => {
  const found = filterPlaythroughs(list, { ...defaultListOptions, ...options });
  expect(found.map(({ game }) => game.name)).toEqual(expected);
});
