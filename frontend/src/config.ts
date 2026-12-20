/** The identity server. Moving to another one should only mean changing these. */
export const identityServer = {
  authority: `${window.location.origin}/auth/realms/game-tracker`,
  clientId: 'game-tracker-web',
  scope: 'openid games:read games:write',
  /** Sent with a login request to open one of the identity server's account screens. */
  accountScreens: {
    profile: { kc_action: 'UPDATE_PROFILE' },
    password: { kc_action: 'UPDATE_PASSWORD' },
  },
};
