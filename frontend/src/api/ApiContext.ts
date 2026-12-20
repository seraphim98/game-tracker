import { createContext, useContext } from 'react';

import type { ApiClient } from './ApiClient';

export const ApiContext = createContext<ApiClient | null>(null);

export function useApi(): ApiClient {
  const api = useContext(ApiContext);

  if (api === null) {
    throw new Error('useApi needs an ApiContext around it');
  }

  return api;
}
