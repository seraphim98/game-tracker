# database

Connects to Postgres, keeps its structure up to date, and holds the queries.

## Migrations

`Open` applies any new files in `migrations` before the API accepts requests. goose records which have run in the `goose_db_version` table, so each runs once.

To change the structure, add the next numbered file. Never edit one that has already run, because it won't run again.

## Queries

The SQL in `queries/*.sql` is written by hand. sqlc generates the `.go` files beside it, using the migrations to check table and column names. After changing a query or migration, run this from `backend`:

`go run github.com/sqlc-dev/sqlc/cmd/sqlc@v1.31.1 generate`

Queries that touch a person's data must filter on `user_id`.

## Connection

`Open` reads `PGHOST`, `PGDATABASE`, `PGUSER` and `PGPASSWORD`.

## Testing

`databasetest.Start` creates an empty database on the server in `TEST_DATABASE_URL` and deletes it after the test. Tests fail if it isn't set, so the ownership tests can't be skipped by accident.
