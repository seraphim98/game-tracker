import { screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { expect, it } from 'vitest';

import type { ApiClient } from '../api/ApiClient';
import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { playthroughOf } from '../testing/samples';
import { StatsPage } from './StatsPage';

const loggedIn = { user: { profile: { name: 'Sam Example' } } } as AuthContextProps;

const renderPage = (api: ApiClient) =>
  renderWithApi(
    <AuthContext value={loggedIn}>
      <StatsPage />
    </AuthContext>,
    api,
  );

const rowsOf = (name: string) =>
  within(screen.getByRole('figure', { name }))
    .getAllByRole('listitem')
    .map((row) => row.textContent);

it('describes the latest year, then another', async () => {
  const api = fakeApi();
  api.listPlaythroughs.mockResolvedValue([
    playthroughOf('Halo', { playedYear: 2026, platform: 'Xbox', hours: 12 }),
    playthroughOf('Reach', { playedYear: 2026, platform: 'Xbox', hours: 40 }),
    playthroughOf('Portal', { playedYear: 2026 }),
    playthroughOf('Tetris', { playedYear: 2019 }),
  ]);
  renderPage(api);

  expect(await screen.findByRole('heading', { level: 1 })).toHaveTextContent('Indie took 100% of your hours');
  expect(rowsOf('Games by platform')).toEqual(['Xbox 2 games']);
  expect(screen.getByRole('figure', { name: 'Games by platform' })).toHaveTextContent('Leaves out 1 game with no platform.');
  expect(rowsOf('Games by length')).toEqual([
    'Under 10 hours 0 games',
    '10 to 29 hours 1 game',
    '30 to 49 hours 1 game',
    '50 or more 0 games',
  ]);

  const longest = within(screen.getByRole('region', { name: 'Longest games' })).getAllByRole('listitem');
  expect(longest.map((game) => game.textContent)).toEqual(['40 hoursReach', '12 hoursHalo']);

  await userEvent.selectOptions(screen.getByLabelText('Year'), '2019');
  expect(screen.getByRole('heading', { level: 1 })).toHaveTextContent('Indie is your most played genre');
  expect(screen.getAllByText('Add hours to your games to see this.')).toHaveLength(3);

  await userEvent.selectOptions(screen.getByLabelText('Year'), 'All time');
  expect(rowsOf('Games by genre')).toEqual(['Indie 4 games', 'Platform 4 games']);
});

it('ranks the series of the year shown', async () => {
  const api = fakeApi();
  api.listPlaythroughs.mockResolvedValue([
    playthroughOf('Halo', { playedYear: 2026, hours: 12 }, 'Halo'),
    playthroughOf('Reach', { playedYear: 2019 }, 'Halo'),
    playthroughOf('Tetris', { playedYear: 2018 }),
  ]);
  renderPage(api);

  const section = within(await screen.findByRole('region', { name: 'Most played series' }));
  expect(section.getByRole('listitem')).toHaveTextContent('Halo 1 game, 12 hours');

  await userEvent.selectOptions(screen.getByLabelText('Year'), 'All time');
  expect(section.getByRole('listitem')).toHaveTextContent('Halo 2 games, 12 hours');

  await userEvent.selectOptions(screen.getByLabelText('Year'), '2018');
  expect(section.getByText("No games here from a series you've played two or more of.")).toBeInTheDocument();
});

it('says when there is nothing to show', async () => {
  renderPage(fakeApi());
  expect(await screen.findByText('Add some games to see your stats.')).toBeInTheDocument();
});

it('shows why the games could not be loaded', async () => {
  const api = fakeApi();
  api.listPlaythroughs.mockRejectedValue(new ApiError(403, 'not allowed'));
  renderPage(api);

  expect(await screen.findByRole('alert')).toHaveTextContent('not allowed');
});
