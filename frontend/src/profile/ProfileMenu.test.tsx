import { screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthContext, type AuthContextProps } from 'react-oidc-context';
import { describe, expect, it, vi } from 'vitest';

import type { ApiClient } from '../api/ApiClient';
import { ApiError } from '../api/ApiError';
import { fakeApi } from '../testing/fakeApi';
import { renderWithApi } from '../testing/renderWithApi';
import { ProfileMenu } from './ProfileMenu';

const signinRedirect = vi.fn<AuthContextProps['signinRedirect']>();
const loggedIn = { user: { profile: { name: 'Sam Example', email: 'sam@example.com' } }, signinRedirect } as unknown as AuthContextProps;

const renderMenu = (api: ApiClient) =>
  renderWithApi(
    <AuthContext value={loggedIn}>
      <ProfileMenu narrow={false} />
    </AuthContext>,
    api,
  );

const profileButton = () => screen.getByTitle('Change picture');
const shownPicture = () => profileButton().querySelector('[data-picture]')?.getAttribute('data-picture');

describe('ProfileMenu', () => {
  it.each([
    ['Edit details', 'UPDATE_PROFILE'],
    ['Change password', 'UPDATE_PASSWORD'],
  ])('%s in account settings opens the identity server', async (label, action) => {
    renderMenu(fakeApi());

    await userEvent.click(screen.getByRole('button', { name: 'Account settings' }));
    expect(await screen.findByText('sam@example.com')).toBeInTheDocument();
    await userEvent.click(screen.getByRole('button', { name: label }));
    expect(signinRedirect).toHaveBeenLastCalledWith({ extraQueryParams: { kc_action: action } });
  });

  it('shows the saved picture', async () => {
    const api = fakeApi();
    api.getProfile.mockResolvedValue({ picture: 'cat' });
    renderMenu(api);

    await waitFor(() => expect(shownPicture()).toBe('cat'));
  });

  it.each([null, 'retired', 'constructor'])('shows initials when the picture is %s', async (picture) => {
    const api = fakeApi();
    api.getProfile.mockResolvedValue({ picture });
    renderMenu(api);

    await waitFor(() => expect(api.getProfile).toHaveBeenCalled());
    expect(profileButton()).toHaveTextContent('SE');
    expect(shownPicture()).toBeUndefined();
  });

  it('saves a chosen picture and shows it straight away', async () => {
    const api = fakeApi();
    api.updateProfile.mockResolvedValue({ picture: 'robot' });
    renderMenu(api);

    await userEvent.click(profileButton());
    expect(await screen.findByRole('button', { name: 'My initials' })).toHaveAttribute('aria-pressed', 'true');
    await userEvent.click(screen.getByRole('button', { name: 'robot' }));

    await waitFor(() => expect(shownPicture()).toBe('robot'));
    expect(api.updateProfile).toHaveBeenCalledWith({ picture: 'robot' });
    await waitFor(() => expect(screen.queryByRole('dialog')).not.toBeInTheDocument());
  });

  it('can go back to initials', async () => {
    const api = fakeApi();
    api.getProfile.mockResolvedValue({ picture: 'cat' });
    api.updateProfile.mockResolvedValue({ picture: null });
    renderMenu(api);
    await waitFor(() => expect(shownPicture()).toBe('cat'));

    await userEvent.click(profileButton());
    await userEvent.click(await screen.findByRole('button', { name: 'My initials' }));
    await waitFor(() => expect(shownPicture()).toBeUndefined());
    expect(api.updateProfile).toHaveBeenCalledWith({ picture: null });
  });

  it('keeps the old picture when saving fails', async () => {
    const api = fakeApi();
    api.getProfile.mockResolvedValue({ picture: 'cat' });
    api.updateProfile.mockRejectedValue(new ApiError(500, 'something went wrong'));
    renderMenu(api);
    await waitFor(() => expect(shownPicture()).toBe('cat'));

    await userEvent.click(profileButton());
    await userEvent.click(await screen.findByRole('button', { name: 'robot' }));
    expect(await screen.findByRole('alert')).toHaveTextContent('something went wrong');
    expect(shownPicture()).toBe('cat');
  });
});
