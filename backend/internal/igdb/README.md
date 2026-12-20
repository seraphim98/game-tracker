# igdb

Looks up games in [IGDB](https://api-docs.igdb.com/), which Twitch runs.

- **Login:** the app logs in as itself with `IGDB_CLIENT_ID` and `IGDB_CLIENT_SECRET`. The `oauth2` library gets a token and replaces it when it expires.
- **Limit:** IGDB allows 4 requests a second, so every user shares one queue. A request that would wait more than 3 seconds fails with `ErrBusy`.
- **Left out of searches:** special editions, mods, forks and updates.

The series is the game's first franchise, or its first collection if it has none. The publisher is the first one listed. All genres and platforms are kept.

`igdbtest` is a pretend IGDB for tests.
