import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { expect, it } from 'vitest';

import { ApiError } from '../api/ApiError';
import type { Playthrough } from '../api/Playthrough';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { celeste, playthroughOf } from '../testing/samples';
import { FillInPage } from './FillInPage';

const loggedIn = { user: { profile: { name: 'Sam Example' } } } as AuthContextProps;
const halo = playthroughOf('Halo', { startedOn: '2024-01-05', completedOn: '2024-02-10' });
const portal = playthroughOf('Portal', { playedYear: 2019 });
const done = playthroughOf('Done', { playedYear: 2018, platform: celeste.platforms[0]!, hours: 5 });

async function renderPage(playthroughs: Playthrough[] = [halo, portal, done]) {
  const api = fakeApi();
  api.listPlaythroughs.mockResolvedValue(playthroughs);
  api.updatePlaythrough.mockImplementation(async (id, { gameId: _gameId, ...changes }) => ({
    ...playthroughs.find((playthrough) => playthrough.id === id)!,
    ...changes,
  }));
  renderWithApi(
    <AuthContext value={loggedIn}>
      <FillInPage />
    </AuthContext>,
    api,
  );
  await screen.findByRole('heading', { name: 'Hours and platforms' });
  return api;
}

const hoursOf = (label: string) => screen.getByRole('textbox', { name: `Hours for ${label}` });
const platformOf = (label: string) => screen.getByRole('combobox', { name: `Platform for ${label}` });

it('saves hours on Enter, moves to the next game, and leaves the dates alone', async () => {
  const api = await renderPage();
  await userEvent.type(hoursOf('Halo, 2024'), '12{Enter}');

  expect(hoursOf('Portal, 2019')).toHaveFocus();
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(api.updatePlaythrough.mock.calls).toEqual([
    [
      halo.id,
      {
        gameId: halo.game.id,
        startedOn: '2024-01-05',
        completedOn: '2024-02-10',
        playedYear: null,
        platform: null,
        hours: 12,
      },
    ],
  ]);
});

it('keeps both fields when they are filled in quickly, and keeps the finished row in view', async () => {
  const api = await renderPage();
  await userEvent.selectOptions(platformOf('Halo, 2024'), 'Nintendo Switch');
  await userEvent.type(hoursOf('Halo, 2024'), '12');
  await userEvent.tab();

  await waitFor(() => expect(screen.getByText('2 of 3 games filled in')).toBeInTheDocument());
  expect(api.updatePlaythrough).toHaveBeenLastCalledWith(
    halo.id,
    expect.objectContaining({ platform: 'Nintendo Switch', hours: 12 }),
  );
  expect(hoursOf('Halo, 2024')).toHaveValue('12');
});

it('shows only games missing something, until asked for every game', async () => {
  await renderPage();
  expect(screen.queryByText('Done')).not.toBeInTheDocument();

  await userEvent.selectOptions(screen.getByLabelText('Show'), 'Every game');
  expect(hoursOf('Done, 2018')).toHaveValue('5');
});

it('saves nothing when nothing changed, or the hours make no sense', async () => {
  const api = await renderPage();
  await userEvent.click(hoursOf('Halo, 2024'));
  await userEvent.tab();

  await userEvent.type(hoursOf('Portal, 2019'), '1.5{Enter}');
  expect(screen.getByText('Use a whole number from 1 to 10,000')).toBeInTheDocument();
  expect(api.updatePlaythrough).not.toHaveBeenCalled();
});

it('says when a save failed, and tries again', async () => {
  const api = await renderPage();
  api.updatePlaythrough.mockRejectedValueOnce(new ApiError(500, 'something went wrong'));
  await userEvent.type(hoursOf('Halo, 2024'), '12{Enter}');
  expect(await screen.findByText('Not saved: something went wrong')).toBeInTheDocument();

  await userEvent.type(hoursOf('Halo, 2024'), '{Enter}');
  expect(await screen.findByText('Saved')).toBeInTheDocument();
  expect(api.updatePlaythrough).toHaveBeenCalledTimes(2);
});

it('only asks for hours when a game has no platforms', async () => {
  await renderPage([{ ...halo, hours: 3, game: { ...halo.game, platforms: [] } }]);
  expect(screen.getByText('1 of 1 games filled in')).toBeInTheDocument();
  expect(screen.getByText('Every game is filled in.')).toBeInTheDocument();
});
