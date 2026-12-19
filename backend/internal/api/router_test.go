package api

import (
	"bytes"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/auth/authtest"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	m.Run()
}

func call(r http.Handler, method, path, token string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}
	w := httptest.NewRecorder()
	r.ServeHTTP(w, req)
	return w
}

func TestHealth(t *testing.T) {
	r := NewRouter(slog.New(slog.DiscardHandler), authtest.StartIdentityServer(t).Verifier(t))

	w := call(r, http.MethodGet, "/api/health", "")

	if w.Code != http.StatusOK {
		t.Errorf("got %d, want 200", w.Code)
	}
}

func TestMeDescribesTheCaller(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	r := NewRouter(slog.New(slog.DiscardHandler), server.Verifier(t))

	for _, subject := range []string{"user-1", "user-2"} {
		w := call(r, http.MethodGet, "/api/me", server.AccessToken(t, subject))

		want := `{"scopes":["openid","games:read","games:write"],"subject":"` + subject + `"}`
		if w.Code != http.StatusOK || w.Body.String() != want {
			t.Errorf("got %d %s, want 200 %s", w.Code, w.Body, want)
		}
	}
}

func TestOnlyListedRoutesArePublic(t *testing.T) {
	publicRoutes := map[string]bool{"GET /api/health": true}
	r := NewRouter(slog.New(slog.DiscardHandler), authtest.StartIdentityServer(t).Verifier(t))

	for _, route := range r.Routes() {
		name := route.Method + " " + route.Path
		isPublic := call(r, route.Method, route.Path, "").Code != http.StatusUnauthorized
		if isPublic != publicRoutes[name] {
			t.Errorf("%s: public is %t, want %t", name, isPublic, publicRoutes[name])
		}
	}
}

func TestAccessTokensAreNeverLogged(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	var logs bytes.Buffer
	r := NewRouter(slog.New(slog.NewJSONHandler(&logs, nil)), server.Verifier(t))
	token := server.AccessToken(t, "user-1")

	call(r, http.MethodGet, "/api/me", token)
	call(r, http.MethodGet, "/api/me", token+"tampered")

	if got := strings.Count(logs.String(), "\n"); got != 2 {
		t.Fatalf("got %d log lines, want 2: %s", got, &logs)
	}
	for _, part := range strings.Split(token, ".") {
		if strings.Contains(logs.String(), part) {
			t.Errorf("part of the token was logged: %s", &logs)
		}
	}
}

func TestRejectionReasonsAreLogged(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	for token, reason := range map[string]string{
		"":         "no token present in request",
		"nonsense": "access token rejected: oidc: malformed jwt",
	} {
		var logs bytes.Buffer
		r := NewRouter(slog.New(slog.NewJSONHandler(&logs, nil)), server.Verifier(t))

		call(r, http.MethodGet, "/api/me", token)

		if !strings.Contains(logs.String(), reason) {
			t.Errorf("token %q: want %q in the log, got %s", token, reason, &logs)
		}
	}
}
