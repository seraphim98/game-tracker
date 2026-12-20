import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, it } from 'vitest';

import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { ColourSchemeMenu } from './ColourSchemeMenu';

beforeEach(() => localStorage.clear());

it('switches to dark, and remembers it', async () => {
  const { unmount } = renderWithApi(<ColourSchemeMenu />, fakeApi());
  expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'light');

  await userEvent.click(screen.getByRole('button', { name: 'Light or dark' }));
  await userEvent.click(await screen.findByRole('menuitem', { name: 'Dark' }));
  expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'dark');

  unmount();
  renderWithApi(<ColourSchemeMenu />, fakeApi());
  expect(document.documentElement).toHaveAttribute('data-mantine-color-scheme', 'dark');
});
