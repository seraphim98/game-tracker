# games

The list of games shared by everyone. Who played them is in `playthroughs`.

| Request | Needs | Success |
|---|---|---|
| `GET /api/games?search=halo` | `games:read` | 200 with `{"games": [...]}`: the first 50 matches by name |
| `GET /api/games/:id` | `games:read` | 200 |
| `POST /api/games` | `games:write` and `game-admin` | 201 |
| `PUT /api/games/:id` | `games:write` and `game-admin` | 200; replaces every field |
| `DELETE /api/games/:id` | `games:write` and `game-admin` | 204, or 409 if anyone has played it |

```json
{ "name": "Halo", "series": "Halo", "publisher": "Microsoft" }
```

Games are normally added through `catalogue`, which also fills in `igdbId`, `releaseYear`, `coverUrl`, `genres` and `platforms`. Admins can add and correct them here. Only `name` is required. Each field can be up to 200 characters.

These rows have no owner, so the admin role protects them instead of a `user_id` check.
