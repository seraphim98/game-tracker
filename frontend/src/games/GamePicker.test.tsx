import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { celeste, halo } from '../testing/samples';
import { GamePicker } from './GamePicker';

describe('GamePicker', () => {
  it('offers shared games while typing, without asking IGDB', async () => {
    const api = fakeApi();
    api.searchGames.mockResolvedValue([celeste]);
    const onPick = vi.fn();
    renderWithApi(<GamePicker onPick={onPick} />, api);

    await userEvent.type(screen.getByLabelText('Game'), 'cel');
    await userEvent.click(await screen.findByRole('button', { name: /^Celeste/ }));

    expect(onPick).toHaveBeenCalledWith({ source: 'shared', game: celeste });
    expect(api.searchGames.mock.calls).toEqual([['cel']]);
    expect(api.searchCatalogue).not.toHaveBeenCalled();
  });

  it('asks IGDB when Enter is pressed', async () => {
    const api = fakeApi();
    api.searchCatalogue.mockResolvedValue([halo]);
    const onPick = vi.fn();
    renderWithApi(<GamePicker onPick={onPick} />, api);

    await userEvent.type(screen.getByLabelText('Game'), ' halo {Enter}');
    await userEvent.click(await screen.findByRole('button', { name: /^Halo/ }));

    expect(api.searchCatalogue.mock.calls).toEqual([['halo']]);
    expect(onPick).toHaveBeenCalledWith({ source: 'igdb', game: halo });
  });

  it('says when IGDB has no match', async () => {
    renderWithApi(<GamePicker onPick={vi.fn()} />, fakeApi());

    await userEvent.type(screen.getByLabelText('Game'), 'zzz');
    await userEvent.click(screen.getByRole('button', { name: /Search IGDB/ }));

    expect(await screen.findByText('IGDB has no games matching "zzz".')).toBeInTheDocument();
  });

  it('shows a failed IGDB search, and lets it be tried again', async () => {
    const api = fakeApi();
    api.searchCatalogue.mockRejectedValueOnce(new ApiError(429, 'too many requests')).mockResolvedValue([halo]);
    renderWithApi(<GamePicker onPick={vi.fn()} />, api);

    await userEvent.type(screen.getByLabelText('Game'), 'halo{Enter}');
    expect(await screen.findByRole('alert')).toHaveTextContent('too many requests');

    await userEvent.click(screen.getByRole('button', { name: /Search IGDB/ }));
    expect(await screen.findByRole('button', { name: /^Halo/ })).toBeInTheDocument();
    await waitFor(() => expect(screen.queryByRole('alert')).not.toBeInTheDocument());
  });
});
