package catalogue_test

import (
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
	"game-tracker/backend/internal/igdb/igdbtest"
)

const savedHalo = `"igdbId":740,"releaseYear":2001,"coverUrl":"https://images.igdb.com/igdb/image/upload/t_cover_big/co2r2r.jpg","genres":["Shooter","Adventure"],"platforms":["Xbox","PC (Microsoft Windows)"],` +
	`"name":"Halo: Combat Evolved","series":"Halo","publisher":"Microsoft Game Studios"}`

type game struct{ ID, Name string }

func TestAnyoneCanAddARealGameOnce(t *testing.T) {
	server := apitest.Start(t)
	server.IGDB.Reply(http.StatusOK, igdbtest.Halo)
	alice, bob := server.LogIn(t, "alice"), server.LogIn(t, "bob")

	added := alice(http.MethodPost, "/api/catalogue/740", "")
	again := bob(http.MethodPost, "/api/catalogue/740", "")

	id := apitest.Decode[game](t, added, http.StatusCreated).ID
	if !strings.HasSuffix(added.Body.String(), savedHalo) {
		t.Errorf("saved %s", added.Body)
	}

	if got := apitest.Decode[game](t, again, http.StatusOK).ID; got != id {
		t.Errorf("bob got game %s, want %s", got, id)
	}

	if asked := len(server.IGDB.Queries()); asked != 1 {
		t.Errorf("asked IGDB %d times, want 1", asked)
	}
}

func TestDetailsCannotBeChosenInTheRequest(t *testing.T) {
	server := apitest.Start(t)
	server.IGDB.Reply(http.StatusOK, igdbtest.Halo)

	w := server.LogIn(t, "alice")(http.MethodPost, "/api/catalogue/740?name=Fake", `{"name":"Fake","igdbId":1,"coverUrl":"https://evil.test"}`)

	if w.Code != http.StatusCreated || !strings.HasSuffix(w.Body.String(), savedHalo) {
		t.Errorf("got %d %s", w.Code, w.Body)
	}
}

func TestSearchDoesNotSaveAnything(t *testing.T) {
	server := apitest.Start(t)
	server.IGDB.Reply(http.StatusOK, igdbtest.Halo)
	alice := server.LogIn(t, "alice")

	found := apitest.Decode[struct{ Games []game }](t, alice(http.MethodGet, "/api/catalogue?search=halo", ""), http.StatusOK)
	if len(found.Games) != 1 || found.Games[0].Name != "Halo: Combat Evolved" {
		t.Errorf("found %+v", found)
	}

	if saved := alice(http.MethodGet, "/api/games", "").Body.String(); saved != `{"games":[]}` {
		t.Errorf("the shared games are now %s", saved)
	}
}

func TestBadRequestsNeverReachIGDB(t *testing.T) {
	server := apitest.Start(t)
	alice := server.LogIn(t, "alice")

	for request, want := range map[string]int{
		"GET /api/catalogue":                                    http.StatusBadRequest,
		"GET /api/catalogue?search=%20":                         http.StatusBadRequest,
		"GET /api/catalogue?search=%00":                         http.StatusBadRequest,
		"GET /api/catalogue?search=" + strings.Repeat("a", 201): http.StatusBadRequest,
		"POST /api/catalogue/nonsense":                          http.StatusNotFound,
		"POST /api/catalogue/-1":                                http.StatusNotFound,
		"POST /api/catalogue/99999999999999999999":              http.StatusNotFound,
	} {
		method, path, _ := strings.Cut(request, " ")
		if w := alice(method, path, ""); w.Code != want {
			t.Errorf("%.60s: got %d, want %d", request, w.Code, want)
		}
	}

	if queries := server.IGDB.Queries(); len(queries) != 0 {
		t.Errorf("IGDB was sent %q", queries)
	}
}

func TestIGDBProblemsAreExplained(t *testing.T) {
	for name, test := range map[string]struct {
		status, want int
		reply        string
	}{
		"unknown game": {http.StatusOK, http.StatusNotFound, "[]"},
		"busy":         {http.StatusTooManyRequests, http.StatusServiceUnavailable, ""},
		"broken":       {http.StatusInternalServerError, http.StatusBadGateway, "secret detail"},
	} {
		server := apitest.Start(t)
		server.IGDB.Reply(test.status, test.reply)

		w := server.LogIn(t, "alice")(http.MethodPost, "/api/catalogue/1", "")
		if w.Code != test.want || strings.Contains(w.Body.String(), "secret detail") {
			t.Errorf("%s: got %d %s, want %d", name, w.Code, w.Body, test.want)
		}
	}
}
