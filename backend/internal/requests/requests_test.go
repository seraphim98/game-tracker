package requests_test

import (
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
)

func TestMalformedIDIsNotFound(t *testing.T) {
	admin := apitest.Start(t).LogInAdmin(t)

	for _, resource := range []string{"games", "playthroughs"} {
		for _, method := range []string{http.MethodGet, http.MethodPut, http.MethodDelete} {
			if w := admin(method, "/api/"+resource+"/nonsense", "{}"); w.Code != http.StatusNotFound {
				t.Errorf("%s %s: got %d, want 404", method, resource, w.Code)
			}
		}
	}
}

func TestOversizedRequestIsRejected(t *testing.T) {
	admin := apitest.Start(t).LogInAdmin(t)

	w := admin(http.MethodPost, "/api/games", `{"name":"`+strings.Repeat("a", 17*1024)+`"}`)

	if w.Code != http.StatusRequestEntityTooLarge {
		t.Errorf("got %d, want 413", w.Code)
	}
}

func TestDatabaseFailuresAreLoggedButNotExplained(t *testing.T) {
	server := apitest.Start(t)
	alice := server.LogIn(t, "alice")
	if _, err := server.Database.Exec(t.Context(), "DROP TABLE playthroughs, games"); err != nil {
		t.Fatal(err)
	}

	for _, table := range []string{"games", "playthroughs"} {
		server.Logs.Reset()
		w := alice(http.MethodGet, "/api/"+table, "")

		if w.Code != http.StatusInternalServerError || w.Body.String() != `{"error":"something went wrong"}` {
			t.Errorf("%s: got %d %s", table, w.Code, w.Body)
		}
		if !strings.Contains(server.Logs.String(), table+`\" does not exist`) {
			t.Errorf("%s: the reason isn't in the log: %s", table, server.Logs)
		}
	}
}
