import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { expect, it } from 'vitest';

import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { playthroughOf } from '../testing/samples';
import { StatsPage } from './StatsPage';

it('shows headlines, bars and the numbers behind the line chart', async () => {
  const api = fakeApi();
  api.listPlaythroughs.mockResolvedValue([
    playthroughOf('Portal', { playedYear: 2019 }, 'Portal'),
    playthroughOf('Portal 2', { playedYear: 2021 }, 'Portal'),
    playthroughOf('Halo', { playedYear: 2021 }, 'Halo'),
    playthroughOf('Undated'),
  ]);
  renderWithApi(<StatsPage />, api);

  expect(await screen.findByRole('group', { name: 'Games' })).toHaveTextContent('4');
  expect(screen.getByRole('group', { name: 'Busiest year' })).toHaveTextContent('20212 played');

  const series = within(screen.getByRole('region', { name: 'Top series' })).getAllByRole('listitem');
  expect(series.map((row) => row.textContent)).toEqual(['Portal2']);

  const byYear = screen.getByRole('region', { name: 'Games by year' });
  expect(byYear).toHaveTextContent('Leaves out 1 with no date.');
  await userEvent.click(within(byYear).getByRole('button', { name: 'Show numbers' }));
  const rows = within(byYear).getAllByRole('row').slice(1);
  expect(rows.map((row) => row.textContent)).toEqual(['20212', '20200', '20191']);
});

it('says when there is nothing to show', async () => {
  renderWithApi(<StatsPage />, fakeApi());
  expect(await screen.findByText('Add some games to see your stats.')).toBeInTheDocument();
});

it('shows why the games could not be loaded', async () => {
  const api = fakeApi();
  api.listPlaythroughs.mockRejectedValue(new ApiError(403, 'not allowed'));
  renderWithApi(<StatsPage />, api);

  expect(await screen.findByRole('alert')).toHaveTextContent('not allowed');
});
