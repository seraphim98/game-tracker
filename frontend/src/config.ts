/** The identity server. Moving to another one should only mean changing these. */
export const identityServer = {
  authority: `${window.location.origin}/auth/realms/game-tracker`,
  clientId: 'game-tracker-web',
  scope: 'openid games:read games:write',
};
