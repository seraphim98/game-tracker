# catalogue

Finds real games and adds them to the shared list, so people can't add misspelt or invented ones.

| Request | Scope | Success |
|---|---|---|
| `GET /api/catalogue?search=halo` | `games:read` | 200 with `{"games": [...]}`, up to 20 from IGDB. Saves nothing |
| `POST /api/catalogue/:igdbId` | `games:write` | 201 with the new shared game, or 200 if it was already there |

Only the IGDB ID comes from the request. The name, series, publisher, year, cover, genres and platforms are fetched from IGDB by the API. A game already in the shared list is returned without asking IGDB.

Each user can make 30 of these requests a minute. Replies can also be 503 when the IGDB queue is full, or 502 when IGDB fails.

`FillDetails` runs when the API starts. It finds games saved before genres or platforms were, and asks IGDB for up to 500 of them at a time. If IGDB fails, the API still runs and the rest are tried at the next start.
