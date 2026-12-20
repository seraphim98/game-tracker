# frontend

The React app. It logs people in, shows their playthroughs, and adds, edits and deletes them through the API. The API decides what is allowed; this code only decides what to show.

| Folder | Contains |
|---|---|
| `src/auth` | Logging in and out, and keeping the access token current |
| `src/api` | `ApiClient`, which makes every request, and the types it sends and receives |
| `src/layout` | The header and side menu |
| `src/profile` | The person's name, picture and account links. `pictures.ts` is the set to choose from |
| `src/games` | Finding and picking a game |
| `src/playthroughs` | The list, its search and grouping, and the details and form |
| `src/stats` | The stats page. Each stat is a plain function, shown as bars or a line |
| `src/testing` | Sample data and a pretend API for tests |

`src/config.ts` names the identity server, the app's ID there, and the scopes it asks for.

## Login

`oidc-client-ts` does the OpenID Connect work. `LoginManager` extends its `UserManager`, and `react-oidc-context` passes the result to components.

1. `LoginGate` first tries to log in silently. A hidden frame asks the identity server for a one-time code, using the session cookie from an earlier login.
2. With no session, `WelcomePage` is shown. Its button goes to the login page, which returns to `/callback` with a code.
3. The library swaps the code and its PKCE verifier for tokens, and `AppRoutes` goes to `/`, which removes the code from the address bar.

`/callback` is opened by both the page and the hidden frame. `main.tsx` tells them apart: in a frame, it only hands the reply to the page that opened it.

Tokens are only in memory, so a reload loses them and step 1 gets new ones. The PKCE verifier has to survive the trip to the login page, so it is in `sessionStorage`.

### Account screens

"Edit details" and "Change password" in the account settings are login requests that name a Keycloak screen to show. Keycloak returns to `/callback` afterwards, so the new name arrives in fresh tokens. Keycloak's full account page isn't used, because it logs in again each time it loads, which traps the browser's Back button.

### Renewal

Access tokens last 5 minutes and are renewed a minute before they expire. Each refresh token works once, so requests that need a renewal at the same time share one. If the identity server refuses, the tokens are dropped and the login page is shown. If only the network failed, they are kept.

## Picking a game

Typing searches the shared list. IGDB is only asked when Enter or the button is pressed, because those requests are limited to 30 a minute. An IGDB game joins the shared list when the playthrough is saved, not when it is picked.

## The list

The API sends the whole list, and the browser searches, sorts and groups it. Each of those is a plain function in `src/playthroughs`, applied in that order by `PlaythroughList`.

A year filter matches any year the playthrough touches, so one from December to January is found under both. Year headings use the year it started, or the year it finished if that is all that's known. A series gets its own group once the list has two of its games; the rest are under "Other games".

## Stats

They are worked out in the browser from the list it already has. Games by year and age when played include replays; the others count each game once. A playthrough belongs to the same year as in the list.

## Serving

The `Dockerfile` builds the app into plain files, served by a small Caddy on port 8080. Its `Caddyfile` sends a Content Security Policy that lets the page run only its own scripts and contact only its own address, which limits what injected code could do with a token.

## Commands

From `frontend`:

- Type check: `npm run check`
- Test: `npm test`
- Build: `npm run build`
