package api_test

import (
	"net/http"
	"testing"

	"game-tracker/backend/internal/api/apitest"
)

func allowedRequests(client apitest.Client, path string) int {
	for allowed := range 1000 {
		if client(http.MethodGet, path, "").Code == http.StatusTooManyRequests {
			return allowed
		}
	}

	return 1000
}

func TestEachUserHasTheirOwnRequestLimit(t *testing.T) {
	server := apitest.Start(t)

	for _, name := range []string{"alice", "bob"} {
		client := server.LogIn(t, name)
		if got := allowedRequests(client, "/api/catalogue"); got != 30 {
			t.Errorf("%s made %d catalogue requests, want 30", name, got)
		}

		if got := allowedRequests(client, "/api/me"); got != 269 {
			t.Errorf("%s made %d other requests, want 269", name, got)
		}
	}
}

func TestLoggingInAgainDoesNotResetTheLimit(t *testing.T) {
	server := apitest.Start(t)
	allowedRequests(server.LogIn(t, "alice"), "/api/catalogue")

	if w := server.LogIn(t, "alice", "another-role")(http.MethodGet, "/api/catalogue", ""); w.Code != http.StatusTooManyRequests {
		t.Errorf("got %d, want 429", w.Code)
	}
}
