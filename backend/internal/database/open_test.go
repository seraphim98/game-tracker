package database_test

import (
	"testing"

	"game-tracker/backend/internal/database"
	"game-tracker/backend/internal/database/databasetest"
)

func TestReopeningKeepsExistingData(t *testing.T) {
	url := databasetest.Create(t)
	for want := range 2 {
		pool, err := database.Open(t.Context(), url)
		if err != nil {
			t.Fatal(err)
		}
		var count int
		if err := pool.QueryRow(t.Context(), "SELECT count(*) FROM users").Scan(&count); err != nil || count != want {
			t.Errorf("got %d users, %v, want %d", count, err, want)
		}
		if _, err := pool.Exec(t.Context(), "INSERT INTO users (issuer, subject) VALUES ('issuer', gen_random_uuid())"); err != nil {
			t.Error(err)
		}
		pool.Close()
	}
}

func TestOpenFailsWithoutAServer(t *testing.T) {
	if _, err := database.Open(t.Context(), "postgres://127.0.0.1:1/games"); err == nil {
		t.Error("want an error")
	}
}

func TestDatabaseRejectsInvalidRows(t *testing.T) {
	pool := databasetest.Start(t)
	const setup = "WITH u AS (INSERT INTO users (issuer, subject) VALUES ('i', 's') RETURNING id) "
	const played = "INSERT INTO playthroughs (user_id, game_id, started_on, completed_on) "

	for name, sql := range map[string]string{
		"no name":                  "INSERT INTO games (name) VALUES ('')",
		"long name":                "INSERT INTO games (name) VALUES (repeat('a', 201))",
		"empty series":             "INSERT INTO games (name, series) VALUES ('a', '')",
		"unknown owner":            "WITH g AS (INSERT INTO games (name) VALUES ('a') RETURNING id) " + played + "SELECT gen_random_uuid(), id, NULL, NULL FROM g",
		"unknown game":             setup + played + "SELECT id, gen_random_uuid(), NULL, NULL FROM u",
		"completed before started": setup + ", g AS (INSERT INTO games (name) VALUES ('a') RETURNING id) " + played + "SELECT u.id, g.id, date '2026-02-01', date '2026-01-01' FROM u, g",
		"year and dates":           setup + ", g AS (INSERT INTO games (name) VALUES ('a') RETURNING id) INSERT INTO playthroughs (user_id, game_id, started_on, played_year) SELECT u.id, g.id, date '2026-02-01', 2026 FROM u, g",
	} {
		if _, err := pool.Exec(t.Context(), sql); err == nil {
			t.Errorf("%s: want an error", name)
		}
	}
}
