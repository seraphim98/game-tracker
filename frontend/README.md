# frontend

The React app. It logs people in, shows their playthroughs, and adds, edits and deletes them through the API. The API decides what is allowed; this code only decides what to show.

| Folder | Contains |
|---|---|
| `src/auth` | Logging in and out, and keeping the access token current |
| `src/api` | `ApiClient`, which makes every request, and the types it sends and receives |
| `src/layout` | The sidebar and main area that every page uses |
| `src/profile` | The person's name, picture and account links. `pictures.ts` is the set to choose from |
| `src/games` | Finding and picking a game, and its cover |
| `src/genres` | The genre bars, as a filter in the library and as totals in the stats |
| `src/playthroughs` | The library, its search and filters, and the details and form |
| `src/fillin` | A page for filling in many games' hours and platforms quickly. Each field saves when it is finished with |
| `src/stats` | The stats page. Each stat is a plain function |
| `src/text` | Wording shared by several pages, such as "2 games" |
| `src/testing` | Sample data and a pretend API for tests |

`src/theme.ts` holds every colour, and makes each one a CSS variable. Its test checks that text stands out enough to read. The rules behind the design are in [`design/DESIGN.md`](design/DESIGN.md).

The Archivo font is served with the app instead of from Google, so the security policy can keep blocking other sites.

`src/AppRoutes.tsx` lists the pages: the library at `/`, `/stats` and `/fill-in`.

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

## The library

The API sends the whole list, and the browser does the rest with plain functions in `src/playthroughs`. `Library` applies them in this order:

1. `playthroughsIn` picks the view: one year, games with no dates, all years, or every year grouped by series. The view is in the address, as in `/?show=2025`, so the Back button works.
2. `gamesByGenre` counts the genres in that view, before any filter, so the counts stay still while filtering.
3. `filterPlaythroughs` applies the search, genre and status.
4. `sortPlaythroughs` puts them in order. Games still being played count as the newest.

A playthrough belongs to the year it started, or the year it finished if that is all that's known. A series gets its own group once the list has two of its games; the rest are under "Other games".

## Stats

They are worked out in the browser from the list it already has. Replays count as separate games.

IGDB gives most games several genres. A game and its hours count in full under each of them, so genres can add up to more than the total. "Everything else" counts the games that have any genre outside the top three. Games with no hours or platform are left out of those charts, and the page says how many.

"Your most played series" ranks up to ten series by games. It uses `groupBySeries`, so it has the same series as the library: those with at least two different games in the whole list, even if only one was played in the year shown.

## Filling in hours and platforms

`/fill-in` lists the games missing either. The API replaces a whole playthrough on each update, so every save also sends the dates and the other field. Saves for one game wait for each other, so an older one can't finish last and undo a newer one.

## Serving

The `Dockerfile` builds the app into plain files, served by a small Caddy on port 8080. Its `Caddyfile` sends a Content Security Policy that lets the page run only its own scripts and contact only its own address, which limits what injected code could do with a token.

## Commands

From `frontend`, after `npm ci` the first time:

- Type check: `npm run check`
- Test: `npm test`
- Build: `npm run build`
