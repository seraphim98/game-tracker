import {
  ErrorResponse,
  InMemoryWebStorage,
  type SigninSilentArgs,
  type User,
  UserManager,
  WebStorageStateStore,
} from 'oidc-client-ts';

import { identityServer } from '../config';

/** Keeps the login's tokens in memory, and replaces them before they expire. */
export class LoginManager extends UserManager {
  private renewal: Promise<User | null> | null = null;

  constructor() {
    const callback = `${window.location.origin}/callback`;

    super({
      authority: identityServer.authority,
      client_id: identityServer.clientId,
      scope: identityServer.scope,
      redirect_uri: callback,
      silent_redirect_uri: callback,
      post_logout_redirect_uri: `${window.location.origin}/`,
      userStore: new WebStorageStateStore({ store: new InMemoryWebStorage() }),
      stateStore: new WebStorageStateStore({ store: window.sessionStorage }),
    });
  }

  /** Refresh tokens only work once, so everyone asking at the same time shares one renewal. */
  override signinSilent(args?: SigninSilentArgs): Promise<User | null> {
    this.renewal ??= this.renew(args).finally(() => {
      this.renewal = null;
    });

    return this.renewal;
  }

  async getAccessToken(): Promise<string> {
    let user = await this.getUser();

    if (user === null || user.expired) {
      user = await this.signinSilent();
    }

    if (user === null) {
      throw new Error('You are not logged in.');
    }

    return user.access_token;
  }

  private async renew(args?: SigninSilentArgs): Promise<User | null> {
    try {
      return await super.signinSilent(args);
    } catch (error) {
      if (error instanceof ErrorResponse) {
        await this.removeUser();
      }

      throw error;
    }
  }
}
