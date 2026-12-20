package catalogue_test

import (
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
	"game-tracker/backend/internal/catalogue"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/igdb/igdbtest"
)

func addGamesWithoutDetails(t *testing.T, server *apitest.API) {
	t.Helper()
	const sql = "INSERT INTO games (name, igdb_id, genres) VALUES ('Halo', 740, '{Old}'), ('Gone from IGDB', 999, NULL), ('Added by hand', NULL, NULL)"
	if _, err := server.Database.Exec(t.Context(), sql); err != nil {
		t.Fatal(err)
	}
}

func TestMissingDetailsAreFilledOnce(t *testing.T) {
	server := apitest.Start(t)
	addGamesWithoutDetails(t, server)
	server.IGDB.Reply(http.StatusOK, igdbtest.Halo)
	database, client := queries.New(server.Database), igdb.NewClient(server.IGDB.Config)

	for _, want := range []int{2, 0} {
		if filled, err := catalogue.FillDetails(t.Context(), database, client); err != nil || filled != want {
			t.Errorf("filled %d games, error %v, want %d", filled, err, want)
		}
	}

	asked := server.IGDB.Queries()
	if len(asked) != 1 || !strings.Contains(asked[0], "where id = (740,999); limit 500;") {
		t.Errorf("asked IGDB %q", asked)
	}

	games := server.LogIn(t, "alice")(http.MethodGet, "/api/games", "").Body.String()
	if strings.Count(games, `"genres":["Shooter","Adventure"],"platforms":["Xbox","PC (Microsoft Windows)"]`) != 1 || strings.Count(games, `"genres":[],"platforms":[]`) != 2 {
		t.Errorf("games are %s", games)
	}
}

func TestDetailsAreTriedAgainAfterIGDBFails(t *testing.T) {
	server := apitest.Start(t)
	addGamesWithoutDetails(t, server)
	database, client := queries.New(server.Database), igdb.NewClient(server.IGDB.Config)

	server.IGDB.Reply(http.StatusInternalServerError, "")
	if filled, err := catalogue.FillDetails(t.Context(), database, client); err == nil || filled != 0 {
		t.Errorf("filled %d games, error %v, want an error", filled, err)
	}

	server.IGDB.Reply(http.StatusOK, igdbtest.Halo)
	if filled, err := catalogue.FillDetails(t.Context(), database, client); err != nil || filled != 2 {
		t.Errorf("filled %d games, error %v, want 2", filled, err)
	}
}
