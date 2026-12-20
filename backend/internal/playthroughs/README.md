# playthroughs

The endpoints for a person's own list: which games they played, when, on what and for how long.

| Request | Scope | Success |
|---|---|---|
| `GET /api/playthroughs` | `games:read` | 200 with `{"playthroughs": [...]}`, newest first, by start date or year |
| `GET /api/playthroughs/:id` | `games:read` | 200 |
| `POST /api/playthroughs` | `games:write` | 201 |
| `PUT /api/playthroughs/:id` | `games:write` | 200; replaces every field, so anything left out is cleared |
| `DELETE /api/playthroughs/:id` | `games:write` | 204 |

```json
{ "gameId": "019b3c1e-...", "startedOn": "2026-01-02", "completedOn": null, "playedYear": null, "platform": "Xbox", "hours": 12 }
```

`gameId` must be in the shared list of games. Both dates are optional, but `completedOn` can't be before `startedOn`. When the dates aren't known, `playedYear` (1950 to 2100) can be sent instead, but not with them.

`platform` and `hours` (1 to 10000) are optional. The app offers the platforms IGDB lists for the game, but the API accepts any name, because games added by hand have no list.

Replies include the game's details.

## Ownership

1. `auth.CurrentUser` gives the identity from the verified token.
2. `users.ID` turns it into our own user ID, creating the user on their first request.
3. Every query is limited to that user ID, as in `WHERE id = $1 AND user_id = $2`.

Someone else's playthrough and one that doesn't exist both match no rows, so both give the same 404. Any owner sent in the request is ignored.
