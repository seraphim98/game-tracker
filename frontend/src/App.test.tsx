import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorResponse, User, UserManager } from 'oidc-client-ts';
import { StrictMode } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';

import { App } from './App';
import { LoginManager } from './auth/LoginManager';

const someone = new User({
  access_token: 'the-token',
  token_type: 'Bearer',
  expires_at: Math.floor(Date.now() / 1000) + 300,
  profile: { sub: 'someone', preferred_username: 'sam', iss: 'issuer', aud: 'app', exp: 0, iat: 0 },
});

describe('App', () => {
  let loginManager: LoginManager;
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    loginManager = new LoginManager();
    window.history.replaceState({}, '', '/');
    fetchMock.mockReset();
    fetchMock.mockImplementation(async () => Response.json({ playthroughs: [] }));
    vi.stubGlobal('fetch', fetchMock);
  });

  const renderApp = () =>
    render(
      <StrictMode>
        <App loginManager={loginManager} />
      </StrictMode>,
    );

  it('resumes an existing session once, without a click', async () => {
    const signinSilent = vi.spyOn(UserManager.prototype, 'signinSilent').mockImplementation(async () => {
      await loginManager.storeUser(someone);
      await loginManager.events.load(someone);
      return someone;
    });
    renderApp();

    expect(await screen.findByRole('button', { name: 'Your menu' })).toBeVisible();
    expect(signinSilent).toHaveBeenCalledTimes(1);
  });

  it('offers a login, and loads nothing, when there is no session', async () => {
    vi.spyOn(UserManager.prototype, 'signinSilent').mockRejectedValue(new ErrorResponse({ error: 'login_required' }));
    const signinRedirect = vi.spyOn(loginManager, 'signinRedirect').mockResolvedValue();
    renderApp();

    await userEvent.click(await screen.findByRole('button', { name: 'Log in' }));
    expect(signinRedirect).toHaveBeenCalled();
    expect(screen.queryByRole('alert')).not.toBeInTheDocument();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it('explains a login that failed for another reason', async () => {
    vi.spyOn(UserManager.prototype, 'signinSilent').mockRejectedValue(new Error('Keycloak is down'));
    renderApp();

    expect(await screen.findByRole('alert')).toHaveTextContent('Keycloak is down');
  });

  it('removes the one-time code from the address after logging in', async () => {
    window.history.replaceState({}, '', '/callback?code=one-time&state=abc');
    vi.spyOn(loginManager, 'signinCallback').mockImplementation(async () => {
      await loginManager.storeUser(someone);
      return someone;
    });
    renderApp();

    await screen.findByRole('button', { name: 'Your menu' });
    expect(window.location.href).toBe('https://games.test/');
  });

  it('keeps its address after a reload, and can go back between pages', async () => {
    window.history.replaceState({}, '', '/stats');
    await loginManager.storeUser(someone);
    renderApp();
    expect(await screen.findByText('Add some games to see your stats.')).toBeInTheDocument();

    await userEvent.click(screen.getByRole('link', { name: 'My games' }));
    expect(await screen.findByText(/No games yet/)).toBeInTheDocument();

    window.history.back();
    expect(await screen.findByText('Add some games to see your stats.')).toBeInTheDocument();
    expect(window.location.pathname).toBe('/stats');
  });

  it('returns to the login page when the session ends', async () => {
    await loginManager.storeUser(someone);
    renderApp();
    await screen.findByRole('button', { name: 'Your menu' });

    await loginManager.removeUser();
    expect(await screen.findByRole('button', { name: 'Log in' })).toBeVisible();
    expect(screen.queryByRole('button', { name: 'Your menu' })).not.toBeInTheDocument();
  });

  it('logs out of the identity server too', async () => {
    await loginManager.storeUser(someone);
    const signoutRedirect = vi.spyOn(loginManager, 'signoutRedirect').mockResolvedValue();
    renderApp();

    await userEvent.click(await screen.findByRole('button', { name: 'Your menu' }));
    await userEvent.click(await screen.findByRole('menuitem', { name: 'Log out' }));
    expect(signoutRedirect).toHaveBeenCalled();
  });
});
