import { type Mocked, vi } from 'vitest';

import { ApiClient } from '../api/ApiClient';

export function fakeApi(): Mocked<ApiClient> {
  const api = vi.mockObject(new ApiClient(() => Promise.resolve('token')));
  api.listPlaythroughs.mockResolvedValue([]);
  api.searchGames.mockResolvedValue([]);
  api.searchCatalogue.mockResolvedValue([]);
  api.getProfile.mockResolvedValue({ picture: null });
  return api;
}
