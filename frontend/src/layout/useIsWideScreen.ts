import { useMatches } from '@mantine/core';

/** Wide enough for the side panel, so wider than a phone. */
export function useIsWideScreen(): boolean {
  return useMatches({ base: false, sm: true }, { getInitialValueInEffect: false });
}
