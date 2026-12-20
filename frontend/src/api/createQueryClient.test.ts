import { expect, it } from 'vitest';

import { ApiError } from './ApiError';
import { shouldRetry } from './createQueryClient';

it.each([
  ['a refusal', new ApiError(403, 'forbidden'), 0, false],
  ['too many requests', new ApiError(429, 'slow down'), 0, false],
  ['a server error', new ApiError(503, 'busy'), 0, true],
  ['a network failure', new TypeError('Failed to fetch'), 1, true],
  ['a third failure', new ApiError(503, 'busy'), 2, false],
])('decides whether to retry %s', (_name, error, failures, expected) => {
  expect(shouldRetry(failures, error)).toBe(expected);
});
