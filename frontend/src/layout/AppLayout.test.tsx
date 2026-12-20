import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { beforeEach, expect, it } from 'vitest';

import { fakeApi } from '../testing/fakeApi';
import { mockScreen } from '../testing/mockScreen';
import { renderWithApi } from '../testing/renderWithApi';
import { AppLayout } from './AppLayout';

const loggedIn = { user: { profile: { name: 'Sam Example' } } } as AuthContextProps;

function renderLayout(size: 'phone' | 'desktop') {
  mockScreen(size);

  return renderWithApi(
    <AuthContext value={loggedIn}>
      <AppLayout>content</AppLayout>
    </AuthContext>,
    fakeApi(),
  );
}

beforeEach(() => localStorage.clear());

it('collapses to icons that can still be used, and remembers it', async () => {
  const { unmount } = renderLayout('desktop');
  expect(screen.getByText('Sam Example')).toBeInTheDocument();

  await userEvent.click(screen.getByRole('button', { name: 'Collapse menu' }));
  expect(screen.queryByText('Sam Example')).not.toBeInTheDocument();
  expect(screen.queryByText('Log out')).not.toBeInTheDocument();
  expect(screen.getByRole('button', { name: 'Log out' })).toBeInTheDocument();

  unmount();
  renderLayout('desktop');
  await userEvent.click(screen.getByRole('button', { name: 'Expand menu' }));
  expect(screen.getByText('Sam Example')).toBeInTheDocument();
});

it('always shows the full menu on a phone', () => {
  localStorage.setItem('menu-collapsed', 'true');
  renderLayout('phone');

  expect(screen.getByText('Sam Example')).toBeInTheDocument();
  expect(screen.getByText('Log out')).toBeInTheDocument();
});
