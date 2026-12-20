package auth_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/go-jose/go-jose/v4"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/auth/authtest"
)

func TestRequireScope(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	router := gin.New()
	router.GET("/", auth.RequireUser(server.Verifier(t)), auth.RequireScope("games:read"), func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	for scopes, want := range map[string]int{
		"games:read":             http.StatusOK,
		"openid games:read":      http.StatusOK,
		"":                       http.StatusForbidden,
		"games:write":            http.StatusForbidden,
		"games:reader":           http.StatusForbidden,
		"GAMES:READ":             http.StatusForbidden,
		"games:read,games:write": http.StatusForbidden,
	} {
		claims := server.Claims("alice")
		claims["scope"] = scopes
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("Authorization", "Bearer "+authtest.Sign(t, jose.RS256, server.Key, claims))
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		if w.Code != want {
			t.Errorf("scopes %q: got %d, want %d", scopes, w.Code, want)
		}
		challenge := w.Header().Get("WWW-Authenticate")
		if want == http.StatusForbidden && challenge != `Bearer error="insufficient_scope", scope="games:read"` {
			t.Errorf("scopes %q: challenge is %q", scopes, challenge)
		}
	}
}

func TestRequireRole(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	router := gin.New()
	router.GET("/", auth.RequireUser(server.Verifier(t)), auth.RequireRole("game-admin"), func(c *gin.Context) {
		c.Status(http.StatusOK)
	})

	for name, test := range map[string]struct {
		roles any
		want  int
	}{
		"has the role":    {[]string{"other", "game-admin"}, http.StatusOK},
		"no roles claim":  {nil, http.StatusForbidden},
		"no roles":        {[]string{}, http.StatusForbidden},
		"similar role":    {[]string{"game-admins", "admin", "GAME-ADMIN"}, http.StatusForbidden},
		"roles as string": {"game-admin", http.StatusUnauthorized},
	} {
		claims := server.Claims("alice")
		claims["roles"] = test.roles
		req := httptest.NewRequest(http.MethodGet, "/", nil)
		req.Header.Set("Authorization", "Bearer "+authtest.Sign(t, jose.RS256, server.Key, claims))
		w := httptest.NewRecorder()
		router.ServeHTTP(w, req)

		if w.Code != test.want {
			t.Errorf("%s: got %d, want %d", name, w.Code, test.want)
		}
	}
}
