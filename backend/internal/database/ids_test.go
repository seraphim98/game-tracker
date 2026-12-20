package database_test

import (
	"fmt"
	"slices"
	"testing"

	"github.com/jackc/pgx/v5"

	"game-tracker/backend/internal/database/databasetest"
)

func TestIDsSortInCreationOrder(t *testing.T) {
	pool := databasetest.Start(t)
	var created []string
	for i := range 20 {
		name := fmt.Sprintf("%02d", i)
		_, err := pool.Exec(t.Context(), `
			WITH owner AS (INSERT INTO users (issuer, subject) VALUES ('issuer', $1) RETURNING id),
			     game AS (INSERT INTO games (name) VALUES ($1) RETURNING id)
			INSERT INTO playthroughs (user_id, game_id) SELECT owner.id, game.id FROM owner, game`, name)
		if err != nil {
			t.Fatal(err)
		}
		created = append(created, name)
	}

	for table, query := range map[string]string{
		"users":        "SELECT subject FROM users ORDER BY id",
		"games":        "SELECT name FROM games ORDER BY id",
		"playthroughs": "SELECT name FROM playthroughs JOIN games ON games.id = game_id ORDER BY playthroughs.id",
	} {
		rows, err := pool.Query(t.Context(), query)
		if err != nil {
			t.Fatal(err)
		}
		sorted, err := pgx.CollectRows(rows, pgx.RowTo[string])
		if err != nil {
			t.Fatal(err)
		}
		if !slices.Equal(sorted, created) {
			t.Errorf("%s sorted by ID: got %v, want %v", table, sorted, created)
		}
	}
}
