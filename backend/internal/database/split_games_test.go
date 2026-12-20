package database_test

import (
	"slices"
	"testing"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgxpool"

	"game-tracker/backend/internal/database"
	"game-tracker/backend/internal/database/databasetest"
)

func TestSplittingGamesKeepsEveryPlaythrough(t *testing.T) {
	pool, err := pgxpool.New(t.Context(), databasetest.Create(t))
	if err != nil {
		t.Fatal(err)
	}
	defer pool.Close()
	migrations, closeMigrations, err := database.NewMigrations(pool)
	if err != nil {
		t.Fatal(err)
	}
	defer closeMigrations()
	if _, err := migrations.UpTo(t.Context(), 2); err != nil {
		t.Fatal(err)
	}
	if _, err := pool.Exec(t.Context(), `
		WITH alice AS (INSERT INTO users (issuer, subject) VALUES ('i', 'alice') RETURNING id),
		     bob AS (INSERT INTO users (issuer, subject) VALUES ('i', 'bob') RETURNING id)
		INSERT INTO games (user_id, name, started_on)
		SELECT id, 'Halo', date '2020-01-01' FROM alice
		UNION ALL SELECT id, 'Halo', date '2021-01-01' FROM alice
		UNION ALL SELECT id, 'halo', date '2022-01-01' FROM bob
		UNION ALL SELECT id, 'Portal', NULL FROM bob`); err != nil {
		t.Fatal(err)
	}
	const before = "SELECT u.subject || ' ' || lower(g.name) || ' ' || coalesce(g.started_on::text, '-') FROM games g JOIN users u ON u.id = g.user_id ORDER BY 1"
	const after = "SELECT u.subject || ' ' || lower(g.name) || ' ' || coalesce(p.started_on::text, '-') FROM playthroughs p JOIN games g ON g.id = p.game_id JOIN users u ON u.id = p.user_id ORDER BY 1"
	original := lines(t, pool, before)

	if _, err := migrations.Up(t.Context()); err != nil {
		t.Fatal(err)
	}
	if got := lines(t, pool, after); len(got) != 4 || !slices.Equal(got, original) {
		t.Errorf("got %v, want %v", got, original)
	}
	if got := lines(t, pool, "SELECT lower(name) FROM games ORDER BY 1"); !slices.Equal(got, []string{"halo", "portal"}) {
		t.Errorf("shared games are %v", got)
	}

	if _, err := migrations.DownTo(t.Context(), 2); err != nil {
		t.Fatal(err)
	}
	if got := lines(t, pool, before); !slices.Equal(got, original) {
		t.Errorf("after undoing it: got %v, want %v", got, original)
	}
}

func lines(t *testing.T, pool *pgxpool.Pool, query string) []string {
	t.Helper()
	rows, err := pool.Query(t.Context(), query)
	if err != nil {
		t.Fatal(err)
	}
	found, err := pgx.CollectRows(rows, pgx.RowTo[string])
	if err != nil {
		t.Fatal(err)
	}
	return found
}
