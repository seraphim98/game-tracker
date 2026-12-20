import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { expect, it } from 'vitest';

import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { PageLayout } from './PageLayout';

const loggedIn = { user: { profile: { name: 'Sam Example' } } } as AuthContextProps;

it('links to each page and marks the current one', async () => {
  renderWithApi(
    <AuthContext value={loggedIn}>
      <PageLayout sidebar="filters">content</PageLayout>
    </AuthContext>,
    fakeApi(),
  );
  expect(screen.getByRole('main')).toHaveTextContent('content');
  expect(screen.getByRole('complementary')).toHaveTextContent('filters');
  expect(screen.getByRole('link', { name: 'My games' })).toHaveAttribute('aria-current', 'page');

  await userEvent.click(screen.getByRole('link', { name: 'Stats' }));
  expect(screen.getByRole('link', { name: 'Stats' })).toHaveAttribute('aria-current', 'page');
  expect(screen.getByRole('link', { name: 'My games' })).not.toHaveAttribute('aria-current');
});
