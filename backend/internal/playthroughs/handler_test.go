package playthroughs_test

import (
	"fmt"
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
)

const missingID = "00000000-0000-4000-8000-000000000000"

type playthrough struct {
	ID          string
	Game        struct{ ID, Name string }
	StartedOn   *string
	CompletedOn *string
	PlayedYear  *int
	Platform    *string
	Hours       *int
}

func playing(gameID string) string {
	return fmt.Sprintf(`{"gameId":%q,"startedOn":"2026-01-02","completedOn":"2026-02-03"}`, gameID)
}

func add(t *testing.T, as apitest.Client, body string) (path string) {
	t.Helper()
	created := apitest.Decode[playthrough](t, as(http.MethodPost, "/api/playthroughs", body), http.StatusCreated)
	return "/api/playthroughs/" + created.ID
}

func names(t *testing.T, as apitest.Client) string {
	t.Helper()
	w := as(http.MethodGet, "/api/playthroughs", "")
	list := apitest.Decode[struct{ Playthroughs []playthrough }](t, w, http.StatusOK)
	var found []string
	for _, listed := range list.Playthroughs {
		found = append(found, listed.Game.Name)
	}
	return strings.Join(found, ",")
}

func TestOwnerCanManageTheirPlaythrough(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	halo, portal := apitest.AddGame(t, admin, "Halo"), apitest.AddGame(t, admin, "Portal")
	path := add(t, alice, playing(halo))

	got := apitest.Decode[playthrough](t, alice(http.MethodGet, path, ""), http.StatusOK)
	if got.Game.ID != halo || got.Game.Name != "Halo" || *got.StartedOn != "2026-01-02" || *got.CompletedOn != "2026-02-03" {
		t.Errorf("saved playthrough is %+v", got)
	}

	apitest.Decode[playthrough](t, alice(http.MethodPut, path, `{"gameId":"`+portal+`"}`), http.StatusOK)
	got = apitest.Decode[playthrough](t, alice(http.MethodGet, path, ""), http.StatusOK)
	if got.Game.Name != "Portal" || got.StartedOn != nil || got.CompletedOn != nil {
		t.Errorf("updated playthrough is %+v", got)
	}

	if w := alice(http.MethodDelete, path, ""); w.Code != http.StatusNoContent {
		t.Errorf("delete: got %d, want 204", w.Code)
	}
	if w := alice(http.MethodGet, path, ""); w.Code != http.StatusNotFound {
		t.Errorf("after delete: got %d, want 404", w.Code)
	}
}

func TestStrangerCannotReachAPlaythrough(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	halo := apitest.AddGame(t, admin, "Halo")
	path := add(t, alice, playing(halo))
	before := alice(http.MethodGet, path, "").Body.String()

	for name, stranger := range map[string]apitest.Client{"bob": server.LogIn(t, "bob"), "admin": admin} {
		for method, body := range map[string]string{
			http.MethodGet:    "",
			http.MethodPut:    `{"gameId":"` + halo + `"}`,
			http.MethodDelete: "",
		} {
			existing := stranger(method, path, body)
			missing := stranger(method, "/api/playthroughs/"+missingID, body)
			if existing.Code != http.StatusNotFound || existing.Body.String() != `{"error":"not found"}` {
				t.Errorf("%s, %s: got %d %s, want 404", name, method, existing.Code, existing.Body)
			}
			if existing.Code != missing.Code || existing.Body.String() != missing.Body.String() {
				t.Errorf("%s, %s: the reply reveals that the playthrough exists", name, method)
			}
		}
	}

	if after := alice(http.MethodGet, path, "").Body.String(); after != before {
		t.Errorf("the playthrough changed from %s to %s", before, after)
	}
}

func TestListOnlyContainsOwnPlaythroughs(t *testing.T) {
	server := apitest.Start(t)
	admin, alice, bob := server.LogInAdmin(t), server.LogIn(t, "alice"), server.LogIn(t, "bob")
	add(t, alice, playing(apitest.AddGame(t, admin, "Halo")))
	add(t, bob, playing(apitest.AddGame(t, admin, "Portal")))

	for want, client := range map[string]apitest.Client{"Halo": alice, "Portal": bob, "": admin} {
		if got := names(t, client); got != want {
			t.Errorf("got %q, want %q", got, want)
		}
	}
}

func TestOwnerCannotBeChosenInTheRequest(t *testing.T) {
	server := apitest.Start(t)
	admin, alice, bob := server.LogInAdmin(t), server.LogIn(t, "alice"), server.LogIn(t, "bob")
	halo, portal := apitest.AddGame(t, admin, "Halo"), apitest.AddGame(t, admin, "Portal")
	path := add(t, alice, playing(halo))
	claim := `{"gameId":"` + portal + `","userId":"alice","user_id":"alice","UserID":"alice","subject":"alice"}`

	add(t, bob, claim)
	bob(http.MethodPut, path+"?user_id=alice", claim)

	if got := names(t, alice); got != "Halo" {
		t.Errorf("alice sees %q", got)
	}
	if got := names(t, bob); got != "Portal" {
		t.Errorf("bob sees %q", got)
	}
}

func TestEmptyListIsNotNull(t *testing.T) {
	w := apitest.Start(t).LogIn(t, "alice")(http.MethodGet, "/api/playthroughs", "")

	if w.Code != http.StatusOK || w.Body.String() != `{"playthroughs":[]}` {
		t.Errorf("got %d %s", w.Code, w.Body)
	}
}

func TestNewestPlaythroughsAreListedFirst(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	for name, date := range map[string]string{"No date": "null", "Old": `"2020-01-01"`, "New": `"2026-01-01"`} {
		add(t, alice, `{"gameId":"`+apitest.AddGame(t, admin, name)+`","startedOn":`+date+`}`)
	}

	if got := names(t, alice); got != "New,Old,No date" {
		t.Errorf("got %q", got)
	}
}

func TestYearsAreListedAmongDates(t *testing.T) {
	server := apitest.Start(t)
	admin, alice := server.LogInAdmin(t), server.LogIn(t, "alice")
	for name, when := range map[string]string{
		"No date":   `"startedOn":null`,
		"2019":      `"playedYear":2019`,
		"June 2020": `"startedOn":"2020-06-01"`,
		"2021":      `"playedYear":2021`,
	} {
		add(t, alice, `{"gameId":"`+apitest.AddGame(t, admin, name)+`",`+when+`}`)
	}

	if got := names(t, alice); got != "2021,June 2020,2019,No date" {
		t.Errorf("got %q", got)
	}
}

func TestYearCanReplaceDatesAndBack(t *testing.T) {
	server := apitest.Start(t)
	alice, halo := server.LogIn(t, "alice"), apitest.AddGame(t, server.LogInAdmin(t), "Halo")
	path := add(t, alice, playing(halo))

	got := apitest.Decode[playthrough](t, alice(http.MethodPut, path, `{"gameId":"`+halo+`","playedYear":2019}`), http.StatusOK)
	if got.PlayedYear == nil || *got.PlayedYear != 2019 || got.StartedOn != nil || got.CompletedOn != nil {
		t.Errorf("with a year, the playthrough is %+v", got)
	}

	got = apitest.Decode[playthrough](t, alice(http.MethodPut, path, playing(halo)), http.StatusOK)
	if got.PlayedYear != nil || got.StartedOn == nil {
		t.Errorf("with dates, the playthrough is %+v", got)
	}
}

func TestPlatformAndHoursCanBeSavedAndCleared(t *testing.T) {
	server := apitest.Start(t)
	alice, halo := server.LogIn(t, "alice"), apitest.AddGame(t, server.LogInAdmin(t), "Halo")
	path := add(t, alice, `{"gameId":"`+halo+`","platform":"Xbox","hours":12}`)

	got := apitest.Decode[playthrough](t, alice(http.MethodGet, path, ""), http.StatusOK)
	if got.Platform == nil || *got.Platform != "Xbox" || got.Hours == nil || *got.Hours != 12 {
		t.Errorf("saved playthrough is %+v", got)
	}

	got = apitest.Decode[playthrough](t, alice(http.MethodPut, path, `{"gameId":"`+halo+`"}`), http.StatusOK)
	if got.Platform != nil || got.Hours != nil {
		t.Errorf("cleared playthrough is %+v", got)
	}
}

func TestReplaysAreSeparatePlaythroughs(t *testing.T) {
	server := apitest.Start(t)
	alice, halo := server.LogIn(t, "alice"), apitest.AddGame(t, server.LogInAdmin(t), "Halo")
	first, second := add(t, alice, playing(halo)), add(t, alice, playing(halo))

	if first == second || names(t, alice) != "Halo,Halo" {
		t.Errorf("got %q and %q", first, second)
	}
}

func TestInvalidPlaythroughsAreRejected(t *testing.T) {
	server := apitest.Start(t)
	alice, halo := server.LogIn(t, "alice"), apitest.AddGame(t, server.LogInAdmin(t), "Halo")
	path := add(t, alice, playing(halo))
	before := alice(http.MethodGet, "/api/playthroughs", "").Body.String()
	withDates := func(dates string) string { return `{"gameId":"` + halo + `",` + dates + `}` }

	for _, body := range []string{
		``,
		`{}`,
		`{"gameId":null}`,
		`{"gameId":"nonsense"}`,
		`{"gameId":"` + missingID + `"}`,
		withDates(`"startedOn":"2026-02-30"`),
		withDates(`"startedOn":"01/02/2026"`),
		withDates(`"startedOn":""`),
		withDates(`"startedOn":"infinity"`),
		withDates(`"completedOn":"-infinity"`),
		withDates(`"startedOn":"2026-02-01","completedOn":"2026-01-31"`),
		withDates(`"playedYear":2019,"startedOn":"2019-01-01"`),
		withDates(`"playedYear":2019,"completedOn":"2019-01-01"`),
		withDates(`"playedYear":1949`),
		withDates(`"playedYear":2101`),
		withDates(`"playedYear":2019.5`),
		withDates(`"playedYear":"2019"`),
		withDates(`"hours":0`),
		withDates(`"hours":10001`),
		withDates(`"hours":1.5`),
		withDates(`"platform":" "`),
		withDates(`"platform":"a\u0000b"`),
		withDates(`"platform":"` + strings.Repeat("a", 201) + `"`),
	} {
		for method, target := range map[string]string{http.MethodPost: "/api/playthroughs", http.MethodPut: path} {
			if w := alice(method, target, body); w.Code != http.StatusBadRequest {
				t.Errorf("%s %s: got %d %s, want 400", method, body, w.Code, w.Body)
			}
		}
	}
	if after := alice(http.MethodGet, "/api/playthroughs", "").Body.String(); after != before {
		t.Errorf("the list changed from %s to %s", before, after)
	}
}

func TestPartialDatesAreAccepted(t *testing.T) {
	server := apitest.Start(t)
	alice, halo := server.LogIn(t, "alice"), apitest.AddGame(t, server.LogInAdmin(t), "Halo")

	for _, dates := range []string{
		`"completedOn":"2026-01-31"`,
		`"startedOn":"2026-01-31","completedOn":"2026-01-31"`,
		`"startedOn":null`,
		`"playedYear":1950`,
		`"playedYear":2100`,
		`"hours":1`,
		`"hours":10000`,
	} {
		add(t, alice, `{"gameId":"`+halo+`",`+dates+`}`)
	}
}
