package users_test

import (
	"net/http"
	"strings"
	"testing"

	"game-tracker/backend/internal/api/apitest"
)

func wantProfile(t *testing.T, as apitest.Client, want string) {
	t.Helper()
	if w := as(http.MethodGet, "/api/profile", ""); w.Code != http.StatusOK || w.Body.String() != want {
		t.Errorf("got %d %s, want %s", w.Code, w.Body, want)
	}
}

func TestPictureCanBeChosenAndRemoved(t *testing.T) {
	alice := apitest.Start(t).LogIn(t, "alice")
	wantProfile(t, alice, `{"picture":null}`)

	for _, body := range []string{`{"picture":"ghost"}`, `{"picture":null}`} {
		if w := alice(http.MethodPut, "/api/profile", body); w.Code != http.StatusOK || w.Body.String() != body {
			t.Errorf("got %d %s, want %s", w.Code, w.Body, body)
		}

		wantProfile(t, alice, body)
	}
}

func TestSomeoneElsesPictureCannotBeSeenOrChanged(t *testing.T) {
	server := apitest.Start(t)
	alice, bob := server.LogIn(t, "alice"), server.LogIn(t, "bob")
	alice(http.MethodPut, "/api/profile", `{"picture":"ghost"}`)
	wantProfile(t, bob, `{"picture":null}`)

	bob(http.MethodPut, "/api/profile?subject=alice", `{"picture":"cat","id":"alice","userId":"alice","subject":"alice"}`)
	wantProfile(t, alice, `{"picture":"ghost"}`)
	wantProfile(t, bob, `{"picture":"cat"}`)
}

func TestOnlyPictureNamesAreAccepted(t *testing.T) {
	alice := apitest.Start(t).LogIn(t, "alice")
	alice(http.MethodPut, "/api/profile", `{"picture":"ghost"}`)

	for _, picture := range []string{
		`""`,
		`7`,
		`"Ghost"`,
		`"ghost\n"`,
		`"https://example.com/a.png"`,
		`"<script>"`,
		`"` + strings.Repeat("a", 31) + `"`,
	} {
		if w := alice(http.MethodPut, "/api/profile", `{"picture":`+picture+`}`); w.Code != http.StatusBadRequest {
			t.Errorf("%s: got %d %s, want 400", picture, w.Code, w.Body)
		}
	}

	wantProfile(t, alice, `{"picture":"ghost"}`)
}
