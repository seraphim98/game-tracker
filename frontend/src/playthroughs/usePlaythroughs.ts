import { useQuery } from '@tanstack/react-query';

import { useApi } from '../api/ApiContext';

export function usePlaythroughs() {
  const api = useApi();
  return useQuery({ queryKey: ['playthroughs'], queryFn: () => api.listPlaythroughs() });
}
