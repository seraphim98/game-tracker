import { fireEvent, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { celeste, completedCeleste, halo } from '../testing/samples';
import { PlaythroughForm } from './PlaythroughForm';

const setDate = (label: string, value: string) => fireEvent.change(screen.getByLabelText(label), { target: { value } });

async function pickCeleste() {
  await userEvent.type(screen.getByLabelText('Game'), 'celeste');
  await userEvent.click(await screen.findByRole('button', { name: /^Celeste/ }));
}

function renderNew() {
  const api = fakeApi();
  const onDone = vi.fn();
  api.searchGames.mockResolvedValue([celeste]);
  api.createPlaythrough.mockResolvedValue(completedCeleste);
  renderWithApi(<PlaythroughForm onDone={onDone} />, api);
  return { api, onDone };
}

function renderExisting(playthrough = completedCeleste) {
  const api = fakeApi();
  const onDone = vi.fn();
  renderWithApi(<PlaythroughForm playthrough={playthrough} onDone={onDone} />, api);
  return { api, onDone };
}

describe('adding', () => {
  it('needs a game, but not dates', async () => {
    const { api, onDone } = renderNew();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();

    await pickCeleste();
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.createPlaythrough).toHaveBeenCalledWith({
      gameId: celeste.id,
      startedOn: null,
      completedOn: null,
      playedYear: null,
      platform: null,
      hours: null,
    });
    expect(api.addFromCatalogue).not.toHaveBeenCalled();
  });

  it('adds an IGDB game to the shared list before saving', async () => {
    const { api, onDone } = renderNew();
    api.searchCatalogue.mockResolvedValue([halo]);
    api.addFromCatalogue.mockResolvedValue({ ...celeste, id: 'game-halo' });

    await userEvent.type(screen.getByLabelText('Game'), 'halo{Enter}');
    await userEvent.click(await screen.findByRole('button', { name: /^Halo/ }));
    expect(api.addFromCatalogue).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.addFromCatalogue).toHaveBeenCalledWith(halo.igdbId);
    expect(api.createPlaythrough).toHaveBeenCalledWith(expect.objectContaining({ gameId: 'game-halo' }));
  });

  it('goes from picking a game to its dates, then back to the search for the next game', async () => {
    const { api, onDone } = renderNew();
    expect(screen.getByLabelText('Game')).toHaveFocus();

    await pickCeleste();
    expect(screen.getByLabelText('Started')).toHaveFocus();
    setDate('Started', '2024-01-05');
    setDate('Finished', '2024-02-10');
    await userEvent.click(screen.getByRole('button', { name: 'Save and add another' }));

    expect(await screen.findByText('Added Celeste.')).toBeInTheDocument();
    expect(api.createPlaythrough).toHaveBeenCalledWith({
      gameId: celeste.id,
      startedOn: '2024-01-05',
      completedOn: '2024-02-10',
      playedYear: null,
      platform: null,
      hours: null,
    });
    expect(screen.getByLabelText('Game')).toHaveFocus();
    expect(screen.getByLabelText('Started')).toHaveValue('');
    expect(onDone).not.toHaveBeenCalled();
  });

  it('offers a game just added from IGDB when the same search is repeated', async () => {
    const { api } = renderNew();
    api.searchGames.mockResolvedValueOnce([]);
    api.searchCatalogue.mockResolvedValue([halo]);
    api.addFromCatalogue.mockResolvedValue(celeste);

    await userEvent.type(screen.getByLabelText('Game'), 'celeste');
    await waitFor(() => expect(api.searchGames).toHaveBeenCalledTimes(1));
    await userEvent.keyboard('{Enter}');
    await userEvent.click(await screen.findByRole('button', { name: /^Halo/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save and add another' }));
    await screen.findByText('Added Celeste.');

    await userEvent.type(screen.getByLabelText('Game'), 'celeste');
    expect(await screen.findByRole('group', { name: 'Already in Game Tracker' })).toBeInTheDocument();
  });

  it('saves just a year, and stays on years for the next game', async () => {
    const { api } = renderNew();
    setDate('Started', '2024-01-05');
    await userEvent.click(screen.getByLabelText('Just the year'));
    await pickCeleste();
    expect(screen.getByLabelText('Year played')).toHaveFocus();
    await userEvent.keyboard('2019');
    await userEvent.click(screen.getByRole('button', { name: 'Save and add another' }));

    await screen.findByText('Added Celeste.');
    expect(api.createPlaythrough).toHaveBeenCalledWith({
      gameId: celeste.id,
      startedOn: null,
      completedOn: null,
      playedYear: 2019,
      platform: null,
      hours: null,
    });
    expect(screen.getByLabelText('Year played')).toHaveValue(null);
  });

  it('saves a platform the game is on, and hours, then clears the hours for the next game', async () => {
    const { api } = renderNew();
    expect(screen.queryByRole('combobox', { name: 'Platform' })).not.toBeInTheDocument();
    await pickCeleste();

    await userEvent.click(screen.getByRole('combobox', { name: 'Platform' }));
    expect(screen.getAllByRole('option').map((option) => option.textContent)).toEqual(celeste.platforms);
    await userEvent.click(screen.getByRole('option', { name: 'Nintendo Switch' }));
    await userEvent.type(screen.getByLabelText('Hours played'), '12');
    await userEvent.click(screen.getByRole('button', { name: 'Save and add another' }));

    await screen.findByText('Added Celeste.');
    expect(api.createPlaythrough).toHaveBeenCalledWith(
      expect.objectContaining({ platform: 'Nintendo Switch', hours: 12 }),
    );
    expect(screen.getByLabelText('Hours played')).toHaveValue('');
  });

  it('does not save a platform that the next game is not on', async () => {
    const { api } = renderNew();
    await pickCeleste();
    await userEvent.click(screen.getByRole('combobox', { name: 'Platform' }));
    await userEvent.click(screen.getByRole('option', { name: 'Nintendo Switch' }));

    await userEvent.click(screen.getByRole('button', { name: 'Change' }));
    api.searchGames.mockResolvedValue([{ ...celeste, id: 'game-halo', igdbId: 740, name: 'Halo', platforms: ['Xbox'] }]);
    await userEvent.type(screen.getByLabelText('Game'), 'halo');
    await userEvent.click(await screen.findByRole('button', { name: /^Halo/ }));
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(api.createPlaythrough).toHaveBeenCalled());
    expect(api.createPlaythrough).toHaveBeenCalledWith(expect.objectContaining({ gameId: 'game-halo', platform: null }));
  });

  it('refuses an impossible year', async () => {
    renderNew();
    await pickCeleste();
    await userEvent.click(screen.getByLabelText('Just the year'));
    setDate('Year played', '1066');

    expect(screen.getByText(/Enter a year from 1950/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
  });

  it('refuses dates that are the wrong way round', async () => {
    renderNew();
    await pickCeleste();
    setDate('Started', '2024-02-10');
    setDate('Finished', '2024-01-05');

    expect(screen.getByText('This is before the start date')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Save' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Save and add another' })).toBeDisabled();
  });

  it('keeps what was entered when saving fails', async () => {
    const { api, onDone } = renderNew();
    api.createPlaythrough.mockRejectedValue(new ApiError(500, 'something went wrong'));
    await pickCeleste();
    setDate('Started', '2024-01-05');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('something went wrong');
    expect(screen.getByLabelText('Started')).toHaveValue('2024-01-05');
    expect(onDone).not.toHaveBeenCalled();
  });
});

describe('editing', () => {
  it('starts from the saved values, and can clear a date', async () => {
    const { api, onDone } = renderExisting();
    api.updatePlaythrough.mockResolvedValue(completedCeleste);
    expect(screen.getByLabelText('Started')).toHaveValue('2024-01-05');

    setDate('Finished', '');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.updatePlaythrough).toHaveBeenCalledWith(completedCeleste.id, {
      gameId: celeste.id,
      startedOn: '2024-01-05',
      completedOn: null,
      playedYear: null,
      platform: null,
      hours: null,
    });
  });

  it('opens on the year when that is all that is known, and can switch to dates', async () => {
    const { api, onDone } = renderExisting({ ...completedCeleste, startedOn: null, completedOn: null, playedYear: 2019 });
    api.updatePlaythrough.mockResolvedValue(completedCeleste);
    expect(screen.getByLabelText('Year played')).toHaveValue(2019);

    await userEvent.click(screen.getByLabelText('Dates'));
    setDate('Finished', '2019-06-01');
    await userEvent.click(screen.getByRole('button', { name: 'Save' }));

    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.updatePlaythrough).toHaveBeenCalledWith(completedCeleste.id, {
      gameId: celeste.id,
      startedOn: null,
      completedOn: '2019-06-01',
      playedYear: null,
      platform: null,
      hours: null,
    });
  });

  it('keeps a saved platform and hours, even one IGDB no longer lists', async () => {
    const { api } = renderExisting({ ...completedCeleste, platform: 'Stadia', hours: 9 });
    api.updatePlaythrough.mockResolvedValue(completedCeleste);

    await userEvent.click(screen.getByRole('button', { name: 'Save' }));
    await waitFor(() => expect(api.updatePlaythrough).toHaveBeenCalled());
    expect(api.updatePlaythrough).toHaveBeenCalledWith(
      completedCeleste.id,
      expect.objectContaining({ platform: 'Stadia', hours: 9 }),
    );
  });

  it('only deletes after a second click', async () => {
    const { api, onDone } = renderExisting();
    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(screen.getByRole('button', { name: 'Keep' }));
    expect(api.deletePlaythrough).not.toHaveBeenCalled();

    await userEvent.click(screen.getByRole('button', { name: 'Delete' }));
    await userEvent.click(screen.getByRole('button', { name: 'Yes, delete' }));
    await waitFor(() => expect(onDone).toHaveBeenCalled());
    expect(api.deletePlaythrough).toHaveBeenCalledWith(completedCeleste.id);
  });
});
