const realm = `${window.location.origin}/auth/realms/game-tracker`;

/** The identity server. Moving to another one should only mean changing these. */
export const identityServer = {
  authority: realm,
  accountPage: `${realm}/account`,
  clientId: 'game-tracker-web',
  scope: 'openid games:read games:write',
};
