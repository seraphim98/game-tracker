import { ErrorResponse, User, UserManager } from 'oidc-client-ts';
import { beforeEach, describe, expect, it, type MockInstance, vi } from 'vitest';

import { LoginManager } from './LoginManager';

function userWith(token: string, secondsLeft: number): User {
  return new User({
    access_token: token,
    token_type: 'Bearer',
    expires_at: Math.floor(Date.now() / 1000) + secondsLeft,
    profile: { sub: 'someone', iss: 'issuer', aud: 'app', exp: 0, iat: 0 },
  });
}

describe('LoginManager', () => {
  let librarySignin: MockInstance<UserManager['signinSilent']>;
  let loginManager: LoginManager;

  beforeEach(() => {
    librarySignin = vi.spyOn(UserManager.prototype, 'signinSilent');
    localStorage.clear();
    sessionStorage.clear();
    loginManager = new LoginManager();
  });

  it('asks for the scopes the API needs, and returns to this site', () => {
    expect(loginManager.settings).toMatchObject({
      authority: 'https://games.test/auth/realms/game-tracker',
      redirect_uri: 'https://games.test/callback',
      scope: 'openid games:read games:write',
    });
  });

  it('keeps tokens out of browser storage', async () => {
    await loginManager.storeUser(userWith('secret-token', 300));

    expect(await loginManager.getAccessToken()).toBe('secret-token');
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toContain('secret-token');
  });

  it('uses a current token without renewing it', async () => {
    await loginManager.storeUser(userWith('current', 300));

    await loginManager.getAccessToken();
    expect(librarySignin).not.toHaveBeenCalled();
  });

  it('renews an expired token once, however many requests need it', async () => {
    await loginManager.storeUser(userWith('expired', -1));
    librarySignin.mockResolvedValue(userWith('renewed', 300));

    const tokens = await Promise.all([loginManager.getAccessToken(), loginManager.getAccessToken()]);
    expect(tokens).toEqual(['renewed', 'renewed']);
    expect(librarySignin).toHaveBeenCalledTimes(1);
  });

  it('can renew again later', async () => {
    librarySignin.mockResolvedValue(userWith('renewed', 300));

    await loginManager.signinSilent();
    await loginManager.signinSilent();
    expect(librarySignin).toHaveBeenCalledTimes(2);
  });

  it('logs out when the identity server refuses to renew', async () => {
    await loginManager.storeUser(userWith('expired', -1));
    librarySignin.mockRejectedValue(new ErrorResponse({ error: 'invalid_grant' }));

    await expect(loginManager.getAccessToken()).rejects.toThrow('invalid_grant');
    expect(await loginManager.getUser()).toBeNull();
  });

  it('stays logged in when the network fails', async () => {
    await loginManager.storeUser(userWith('expired', -1));
    librarySignin.mockRejectedValue(new TypeError('Failed to fetch'));

    await expect(loginManager.getAccessToken()).rejects.toThrow('Failed to fetch');
    expect(await loginManager.getUser()).not.toBeNull();
  });
});
