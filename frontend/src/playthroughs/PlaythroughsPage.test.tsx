import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { describe, expect, it } from 'vitest';

import type { ApiClient } from '../api/ApiClient';
import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { completedCeleste } from '../testing/samples';
import { PlaythroughsPage } from './PlaythroughsPage';

const loggedIn = { isAuthenticated: true } as AuthContextProps;

const renderPage = (api: ApiClient) =>
  renderWithApi(
    <AuthContext value={loggedIn}>
      <PlaythroughsPage />
    </AuthContext>,
    api,
  );

describe('PlaythroughsPage', () => {
  it('shows each playthrough', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([completedCeleste]);
    renderPage(api);

    const card = await screen.findByRole('button', { name: 'Edit Celeste' });
    expect(card).toHaveTextContent('2018');
    expect(card).toHaveTextContent('Completed');
  });

  it('shows a year when there are no dates', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([
      { ...completedCeleste, startedOn: null, completedOn: null, playedYear: 2019 },
    ]);
    renderPage(api);

    const card = await screen.findByRole('button', { name: 'Edit Celeste' });
    expect(card).toHaveTextContent('Completed');
    expect(card).toHaveTextContent('Played in 2019');
  });

  it('opens a card for editing', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([completedCeleste]);
    renderPage(api);

    await userEvent.click(await screen.findByRole('button', { name: 'Edit Celeste' }));
    expect(await screen.findByLabelText('Completed')).toHaveValue('2024-02-10');
  });

  it('says when the list is empty, and opens an empty form', async () => {
    renderPage(fakeApi());

    expect(await screen.findByText(/No games yet/)).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: 'Add game' }));
    expect(await screen.findByLabelText('Game')).toHaveValue('');
  });

  it('shows why the list could not be loaded', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockRejectedValue(new ApiError(403, 'not allowed'));
    renderPage(api);

    expect(await screen.findByRole('alert')).toHaveTextContent('not allowed');
    expect(screen.queryByText(/No games yet/)).not.toBeInTheDocument();
  });
});
