import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';

import type { ApiClient } from '../api/ApiClient';
import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { completedCeleste } from '../testing/samples';
import { PlaythroughsPage } from './PlaythroughsPage';

const renderPage = (api: ApiClient) => renderWithApi(<PlaythroughsPage />, api);

describe('PlaythroughsPage', () => {
  it('shows each playthrough', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([completedCeleste]);
    renderPage(api);

    const card = await screen.findByRole('button', { name: /Celeste/ });
    expect(card).toHaveTextContent('Completed');
  });

  it('shows a year when there are no dates', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([
      { ...completedCeleste, startedOn: null, completedOn: null, playedYear: 2019 },
    ]);
    renderPage(api);

    const card = await screen.findByRole('button', { name: /Celeste/ });
    expect(card).toHaveTextContent('Played in 2019');
  });

  it('opens details, then the form, then the updated details', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValue([completedCeleste]);
    renderPage(api);

    await userEvent.click(await screen.findByRole('button', { name: /Celeste/ }));
    const details = await screen.findByRole('dialog', { name: 'Game details' });
    expect(details).toHaveTextContent('Released: 2018');
    expect(details).toHaveTextContent('Publisher: Maddy Makes Games');
    expect(details).toHaveTextContent('Genres: Platform, Indie');
    expect(details).not.toHaveTextContent('Series');
    expect(screen.queryByLabelText('Completed')).not.toBeInTheDocument();

    await userEvent.click(within(details).getByRole('button', { name: 'Edit' }));
    expect(screen.getByLabelText('Completed')).toHaveValue('2024-02-10');

    const updated = { ...completedCeleste, startedOn: null, completedOn: null, playedYear: 2020 };
    api.updatePlaythrough.mockResolvedValue(updated);
    api.listPlaythroughs.mockResolvedValue([updated]);
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(screen.getByRole('dialog', { name: 'Game details' })).toHaveTextContent('Played in 2020'));
  });

  it('closes after deleting', async () => {
    const api = fakeApi();
    api.listPlaythroughs.mockResolvedValueOnce([completedCeleste]).mockResolvedValue([]);
    renderPage(api);

    await userEvent.click(await screen.findByRole('button', { name: /Celeste/ }));
    await userEvent.click(await screen.findByRole('button', { name: 'Edit' }));
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));

    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
    expect(screen.getByText(/No games yet/)).toBeInTheDocument();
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
