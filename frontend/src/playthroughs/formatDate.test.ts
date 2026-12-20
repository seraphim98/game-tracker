import { expect, it, vi } from 'vitest';

import { formatDate } from './formatDate';

it.each(['America/Los_Angeles', 'Europe/London', 'Pacific/Auckland'])('keeps the same day in %s', (timeZone) => {
  vi.stubEnv('TZ', timeZone);

  expect(formatDate('2024-01-05', 'en-GB')).toBe('5 Jan 2024');
  vi.unstubAllEnvs();
});
