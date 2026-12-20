import { expect, it } from 'vitest';

import { pictures } from './pictures';

it('has unique names that the API accepts', () => {
  const names = pictures.map(({ name }) => name);

  expect(new Set(names).size).toBe(names.length);
  expect(names.filter((name) => !/^[a-z]{1,30}$/.test(name))).toEqual([]);
});
