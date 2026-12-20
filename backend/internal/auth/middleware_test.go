package auth_test

import (
	"net/http"
	"net/http/httptest"
	"testing"

	"github.com/gin-gonic/gin"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/auth/authtest"
)

func TestMain(m *testing.M) {
	gin.SetMode(gin.TestMode)
	m.Run()
}

func TestRequireUser(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	token := server.AccessToken(t, "user-1")
	router := gin.New()
	router.GET("/", auth.RequireUser(server.Verifier(t)), func(c *gin.Context) {
		c.String(http.StatusOK, auth.CurrentUser(c).Subject)
	})

	const loginRequired = `{"error":"login required"}`
	const invalidToken = `{"error":"invalid or expired token"}`
	tests := map[string]struct {
		authorization string
		status        int
		body          string
		challenge     string
	}{
		"valid token":      {"Bearer " + token, http.StatusOK, "user-1", ""},
		"lowercase scheme": {"bearer " + token, http.StatusOK, "user-1", ""},
		"no header":        {"", http.StatusUnauthorized, loginRequired, "Bearer"},
		"no token":         {"Bearer", http.StatusUnauthorized, loginRequired, "Bearer"},
		"empty token":      {"Bearer ", http.StatusUnauthorized, invalidToken, `Bearer error="invalid_token"`},
		"wrong scheme":     {"Basic " + token, http.StatusUnauthorized, loginRequired, "Bearer"},
		"invalid token":    {"Bearer nonsense", http.StatusUnauthorized, invalidToken, `Bearer error="invalid_token"`},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			req := httptest.NewRequest(http.MethodGet, "/", nil)
			req.Header.Set("Authorization", test.authorization)
			w := httptest.NewRecorder()

			router.ServeHTTP(w, req)

			if w.Code != test.status || w.Body.String() != test.body {
				t.Errorf("got %d %s, want %d %s", w.Code, w.Body, test.status, test.body)
			}
			if got := w.Header().Get("WWW-Authenticate"); got != test.challenge {
				t.Errorf("got challenge %q, want %q", got, test.challenge)
			}
		})
	}
}

func TestCurrentUserPanicsWithoutRequireUser(t *testing.T) {
	defer func() {
		if recover() == nil {
			t.Error("expected a panic")
		}
	}()
	c, _ := gin.CreateTestContext(httptest.NewRecorder())
	auth.CurrentUser(c)
}
