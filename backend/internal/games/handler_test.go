package games_test

import (
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
)

const halo = `{"name":"Halo","series":"Halo","publisher":"Microsoft"}`

type game struct {
	ID        string
	Name      string
	Series    *string
	Publisher *string
}

func search(t *testing.T, as apitest.Client, query string) string {
	t.Helper()
	found := apitest.Decode[struct{ Games []game }](t, as(http.MethodGet, "/api/games"+query, ""), http.StatusOK)
	var names []string
	for _, match := range found.Games {
		names = append(names, match.Name)
	}
	return strings.Join(names, ",")
}

func TestAdminManagesGamesForEveryone(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	path := "/api/games/" + apitest.Decode[game](t, admin(http.MethodPost, "/api/games", halo), http.StatusCreated).ID

	seen := apitest.Decode[game](t, alice(http.MethodGet, path, ""), http.StatusOK)
	if seen.Name != "Halo" || *seen.Series != "Halo" || *seen.Publisher != "Microsoft" {
		t.Errorf("alice sees %+v", seen)
	}

	apitest.Decode[game](t, admin(http.MethodPut, path, `{"name":" Halo 2 ","series":" "}`), http.StatusOK)
	seen = apitest.Decode[game](t, alice(http.MethodGet, path, ""), http.StatusOK)
	if seen.Name != "Halo 2" || seen.Series != nil || seen.Publisher != nil {
		t.Errorf("after the edit alice sees %+v", seen)
	}

	if w := admin(http.MethodDelete, path, ""); w.Code != http.StatusNoContent {
		t.Errorf("delete: got %d, want 204", w.Code)
	}
	for method, body := range map[string]string{http.MethodGet: "", http.MethodPut: halo, http.MethodDelete: ""} {
		if w := admin(method, path, body); w.Code != http.StatusNotFound {
			t.Errorf("%s after delete: got %d, want 404", method, w.Code)
		}
	}
}

func TestOnlyAdminsCanChangeGames(t *testing.T) {
	server := apitest.Start(t)
	path := "/api/games/" + apitest.AddGame(t, server.LogInAdmin(t), "Halo")

	for name, client := range map[string]apitest.Client{
		"no role":      server.LogIn(t, "alice"),
		"another role": server.LogIn(t, "bob", "admin", "game-admins"),
	} {
		for method, target := range map[string]string{
			http.MethodPost:   "/api/games",
			http.MethodPut:    path,
			http.MethodDelete: path,
		} {
			if w := client(method, target, `{"name":"Changed"}`); w.Code != http.StatusForbidden {
				t.Errorf("%s, %s: got %d, want 403", name, method, w.Code)
			}
		}
		if got := search(t, client, ""); got != "Halo" {
			t.Errorf("%s: the games are now %q", name, got)
		}
	}
}

func TestPlayedGameCannotBeDeleted(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	id := apitest.AddGame(t, admin, "Halo")
	apitest.Decode[game](t, alice(http.MethodPost, "/api/playthroughs", `{"gameId":"`+id+`"}`), http.StatusCreated)

	if w := admin(http.MethodDelete, "/api/games/"+id, ""); w.Code != http.StatusConflict {
		t.Errorf("got %d %s, want 409", w.Code, w.Body)
	}
	if got := search(t, alice, ""); got != "Halo" {
		t.Errorf("the games are now %q", got)
	}
}

func TestSearch(t *testing.T) {
	server := apitest.Start(t)
	admin := server.LogInAdmin(t)
	for _, name := range []string{"Portal", "Halo 2", "Halo", "100% Orange Juice"} {
		apitest.AddGame(t, admin, name)
	}

	for query, want := range map[string]string{
		"":                     "100% Orange Juice,Halo,Halo 2,Portal",
		"?search=hAL":          "Halo,Halo 2",
		"?search=%25":          "100% Orange Juice",
		"?search=_":            "",
		"?search='%20OR%201=1": "",
	} {
		if got := search(t, admin, query); got != want {
			t.Errorf("%q: got %q, want %q", query, got, want)
		}
	}
	if w := admin(http.MethodGet, "/api/games?search=%00", ""); w.Code != http.StatusBadRequest {
		t.Errorf("null character: got %d, want 400", w.Code)
	}
}

func TestNoGamesIsNotNull(t *testing.T) {
	w := apitest.Start(t).LogIn(t, "alice")(http.MethodGet, "/api/games", "")

	if w.Code != http.StatusOK || w.Body.String() != `{"games":[]}` {
		t.Errorf("got %d %s", w.Code, w.Body)
	}
}

func TestInvalidGamesAreRejected(t *testing.T) {
	admin := apitest.Start(t).LogInAdmin(t)
	path := "/api/games/" + apitest.AddGame(t, admin, "Halo")
	long := strings.Repeat("a", 201)

	for _, body := range []string{
		``,
		`nonsense`,
		`{}`,
		`{"name":"   "}`,
		`{"name":5}`,
		`{"name":"` + long + `"}`,
		`{"name":"a","series":"` + long + `"}`,
		`{"name":"a","publisher":"` + long + `"}`,
		`{"name":"bad\u0000name"}`,
		`{"name":"a","series":"bad\u0000series"}`,
	} {
		for method, target := range map[string]string{http.MethodPost: "/api/games", http.MethodPut: path} {
			if w := admin(method, target, body); w.Code != http.StatusBadRequest {
				t.Errorf("%s %.60s: got %d %s, want 400", method, body, w.Code, w.Body)
			}
		}
	}
	if got := search(t, admin, ""); got != "Halo" {
		t.Errorf("the games are now %q", got)
	}
}

func TestLengthIsCountedInCharacters(t *testing.T) {
	apitest.AddGame(t, apitest.Start(t).LogInAdmin(t), strings.Repeat("é", 200))
}
