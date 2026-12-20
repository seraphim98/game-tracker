# backend

The API, in Go with Gin. It makes every authorisation decision and is the only thing that reads or writes the games database.

| Folder | Contains |
|---|---|
| `cmd/api` | Starts the API: reads the settings, updates the database, then serves until it is told to stop |
| `internal/api` | `router.go` lists every endpoint and the checks in front of it. Also the limits on request size and rate |
| `internal/auth` | Who is asking, and what their token allows |
| `internal/users` | Our own record of each person, and their profile |
| `internal/games` | The list of games shared by everyone |
| `internal/catalogue` | Finding games in IGDB and adding them to the shared list |
| `internal/playthroughs` | Each person's private list |
| `internal/igdb` | The IGDB client |
| `internal/database` | Connection, migrations and queries |
| `internal/requests` | Reading requests and refusing them, shared by the handlers |
| `internal/logging` | One log line per request |

## A request's path

1. `logging.Requests` gives it an ID, and `limitBody` refuses bodies over 16 KB.
2. `auth.RequireUser` checks the token, then `limitEachUser` counts the request.
3. `RequireScope`, and `RequireRole` where needed, check what the token allows.
4. The handler reads the input, and its query limits the rows to that user.

Handlers refuse a request through `requests`, so every error has the same shape, `{"error": "..."}`, and its cause is logged but not sent.

## Adding an endpoint

1. For new tables or columns, add a migration. Write the SQL in `internal/database/queries`, and generate the Go code as described in `internal/database/README.md`.
2. Write the handler in the package it belongs to. Use `playthroughs` as the example for data that belongs to a person, and `games` for data that admins look after.
3. Add the route to the `private` group in `router.go`, with the scope it needs.
4. Test it through `apitest`, including a different user trying to use it.

## Testing

`apitest.Start` runs the whole API with a pretend identity server, a pretend IGDB and an empty database. `LogIn` returns a client for any user, which makes tests with two people short:

```go
server := apitest.Start(t)
alice, bob := server.LogIn(t, "alice"), server.LogIn(t, "bob")
```

From `backend`: `go test ./...`, `go vet ./...` and `gofmt -l .`
