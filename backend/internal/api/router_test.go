package api

import (
	"bytes"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/go-jose/go-jose/v4"

	"game-tracker/backend/internal/auth/authtest"
	"game-tracker/backend/internal/database/queries"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	m.Run()
}

func call(router http.Handler, method, path, token string) *httptest.ResponseRecorder {
	req := httptest.NewRequest(method, path, nil)
	if token != "" {
		req.Header.Set("Authorization", "Bearer "+token)
	}

	w := httptest.NewRecorder()
	router.ServeHTTP(w, req)
	return w
}

func TestHealth(t *testing.T) {
	router := NewRouter(slog.New(slog.DiscardHandler), authtest.StartIdentityServer(t).Verifier(t), queries.New(nil), nil)

	w := call(router, http.MethodGet, "/api/health", "")

	if w.Code != http.StatusOK {
		t.Errorf("got %d, want 200", w.Code)
	}
}

func TestMeDescribesTheCaller(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	router := NewRouter(slog.New(slog.DiscardHandler), server.Verifier(t), queries.New(nil), nil)

	for _, subject := range []string{"user-1", "user-2"} {
		w := call(router, http.MethodGet, "/api/me", server.AccessToken(t, subject))

		want := `{"scopes":["openid","games:read","games:write"],"subject":"` + subject + `"}`
		if w.Code != http.StatusOK || w.Body.String() != want {
			t.Errorf("got %d %s, want 200 %s", w.Code, w.Body, want)
		}
	}
}

func TestOnlyListedRoutesArePublic(t *testing.T) {
	publicRoutes := map[string]bool{"GET /api/health": true}
	router := NewRouter(slog.New(slog.DiscardHandler), authtest.StartIdentityServer(t).Verifier(t), queries.New(nil), nil)

	for _, route := range router.Routes() {
		name := route.Method + " " + route.Path
		isPublic := call(router, route.Method, route.Path, "").Code != http.StatusUnauthorized
		if isPublic != publicRoutes[name] {
			t.Errorf("%s: public is %t, want %t", name, isPublic, publicRoutes[name])
		}
	}
}

func TestAccessTokensAreNeverLogged(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	var logs bytes.Buffer
	router := NewRouter(slog.New(slog.NewJSONHandler(&logs, nil)), server.Verifier(t), queries.New(nil), nil)
	token := server.AccessToken(t, "user-1")

	call(router, http.MethodGet, "/api/me", token)
	call(router, http.MethodGet, "/api/me", token+"tampered")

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
		router := NewRouter(slog.New(slog.NewJSONHandler(&logs, nil)), server.Verifier(t), queries.New(nil), nil)

		call(router, http.MethodGet, "/api/me", token)

		if !strings.Contains(logs.String(), reason) {
			t.Errorf("token %q: want %q in the log, got %s", token, reason, &logs)
		}
	}
}

func TestDataRoutesNeedTheRightScope(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	router := NewRouter(slog.New(slog.DiscardHandler), server.Verifier(t), queries.New(nil), nil)
	checked := 0

	for _, route := range router.Routes() {
		if route.Path == "/api/health" || route.Path == "/api/me" {
			continue
		}

		checked++
		wrongScope := "openid games:write"
		if route.Method != http.MethodGet {
			wrongScope = "openid games:read"
		}

		claims := server.Claims("user-1")
		claims["scope"] = wrongScope
		claims["roles"] = []string{"game-admin"}
		w := call(router, route.Method, route.Path, authtest.Sign(t, jose.RS256, server.Key, claims))
		if w.Code != http.StatusForbidden {
			t.Errorf("%s %s with %q: got %d, want 403", route.Method, route.Path, wrongScope, w.Code)
		}
	}

	if checked != 12 {
		t.Errorf("checked %d routes, want 12", checked)
	}
}
