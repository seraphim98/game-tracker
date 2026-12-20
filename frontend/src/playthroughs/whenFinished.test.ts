import { expect, it } from 'vitest';

import { playthroughOf } from '../testing/samples';
import { formatDate, formatDayAndMonth } from './formatDate';
import { whenFinished } from './whenFinished';

const finished = playthroughOf('Halo', { startedOn: '2025-12-30', completedOn: '2026-01-02' });

it.each([
  ['in the heading year', finished, '2026', `Finished ${formatDayAndMonth('2026-01-02')}`],
  ['in another year', finished, '2025', `Finished ${formatDate('2026-01-02')}`],
  ['when the heading is not a year', finished, 'series', `Finished ${formatDate('2026-01-02')}`],
  ['in a year already in the heading', playthroughOf('Halo', { playedYear: 2019 }), '2019', null],
  ['in a year not in the heading', playthroughOf('Halo', { playedYear: 2019 }), 'all', 'Played in 2019'],
  ['when still being played', playthroughOf('Halo', { startedOn: '2026-01-01' }), '2026', null],
])('describes a game finished %s', (_name, playthrough, headingYear, expected) => {
  expect(whenFinished(playthrough, headingYear)).toBe(expected);
});
