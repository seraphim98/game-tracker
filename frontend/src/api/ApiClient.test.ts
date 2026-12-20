import { beforeEach, describe, expect, it, vi } from 'vitest';

import { ApiClient } from './ApiClient';

const fetchMock = vi.fn<typeof fetch>();
const api = new ApiClient(() => Promise.resolve('the-token'));

beforeEach(() => {
  fetchMock.mockReset();
  vi.stubGlobal('fetch', fetchMock);
});

function sentRequest() {
  const [url, options] = fetchMock.mock.calls[0]!;
  return { url, method: options?.method, headers: options?.headers as Headers, body: options?.body };
}

describe('ApiClient', () => {
  it('sends the access token', async () => {
    fetchMock.mockResolvedValue(Response.json({ playthroughs: [] }));

    expect(await api.listPlaythroughs()).toEqual([]);
    expect(sentRequest()).toMatchObject({ url: '/api/playthroughs', method: 'GET' });
    expect(sentRequest().headers.get('Authorization')).toBe('Bearer the-token');
  });

  it('sends nothing when there is no token', async () => {
    const loggedOut = new ApiClient(() => Promise.reject(new Error('You are not logged in.')));

    await expect(loggedOut.listPlaythroughs()).rejects.toThrow('You are not logged in.');
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('sends a new playthrough as JSON', async () => {
    const input = { gameId: 'a-game', startedOn: '2024-01-05', completedOn: null, playedYear: null, platform: null, hours: 12 };
    fetchMock.mockResolvedValue(Response.json({ id: 'new' }, { status: 201 }));

    expect(await api.createPlaythrough(input)).toEqual({ id: 'new' });
    expect(sentRequest()).toMatchObject({ method: 'POST', body: JSON.stringify(input) });
    expect(sentRequest().headers.get('Content-Type')).toBe('application/json');
  });

  it('replaces a playthrough', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 'p1' }));

    await api.updatePlaythrough('p1', { gameId: 'a-game', startedOn: null, completedOn: null, playedYear: null, platform: null, hours: 12 });
    expect(sentRequest()).toMatchObject({ url: '/api/playthroughs/p1', method: 'PUT' });
  });

  it('deletes a playthrough, which has an empty reply', async () => {
    fetchMock.mockResolvedValue(new Response(null, { status: 204 }));

    await api.deletePlaythrough('p1');
    expect(sentRequest()).toMatchObject({ url: '/api/playthroughs/p1', method: 'DELETE' });
  });

  it('escapes searches', async () => {
    fetchMock.mockImplementation(async () => Response.json({ games: [] }));

    await api.searchGames('Ratchet & Clank');
    await api.searchCatalogue('Ratchet & Clank');
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      '/api/games?search=Ratchet+%26+Clank',
      '/api/catalogue?search=Ratchet+%26+Clank',
    ]);
  });

  it('adds a game by its IGDB ID', async () => {
    fetchMock.mockResolvedValue(Response.json({ id: 'g1' }, { status: 201 }));

    expect(await api.addFromCatalogue(740)).toEqual({ id: 'g1' });
    expect(sentRequest()).toMatchObject({ url: '/api/catalogue/740', method: 'POST' });
  });

  it('reads and replaces the profile', async () => {
    fetchMock.mockImplementation(async () => Response.json({ picture: 'ghost' }));

    expect(await api.getProfile()).toEqual({ picture: 'ghost' });
    expect(await api.updateProfile({ picture: 'ghost' })).toEqual({ picture: 'ghost' });
    expect(fetchMock.mock.calls.map(([url, options]) => [url, options?.method])).toEqual([
      ['/api/profile', 'GET'],
      ['/api/profile', 'PUT'],
    ]);
  });

  it("reports the API's own error message", async () => {
    fetchMock.mockResolvedValue(Response.json({ error: 'not found' }, { status: 404 }));

    await expect(api.deletePlaythrough('p1')).rejects.toMatchObject({ status: 404, message: 'not found' });
  });

  it('copes with an error that is not JSON', async () => {
    fetchMock.mockResolvedValue(new Response('<h1>Bad gateway</h1>', { status: 502 }));

    await expect(api.listPlaythroughs()).rejects.toMatchObject({
      status: 502,
      message: 'The server replied with an error (502).',
    });
  });
});
