// Package apitest runs the whole API against a pretend identity server, a pretend IGDB and an empty database.
package apitest

import (
	"bytes"
	"encoding/json"
	"log/slog"
	"net/http"
	"net/http/httptest"
	"strings"
	"testing"

	"github.com/gin-gonic/gin"
	"github.com/jackc/pgx/v5/pgxpool"

	"game-tracker/backend/internal/api"
	"game-tracker/backend/internal/auth/authtest"
	"game-tracker/backend/internal/database/databasetest"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/igdb/igdbtest"
)

type API struct {
	Database *pgxpool.Pool
	Logs     *bytes.Buffer
	IGDB     *igdbtest.Server
	identity *authtest.IdentityServer
	router   http.Handler
}

type Client func(method, path, body string) *httptest.ResponseRecorder

func Start(t *testing.T) *API {
	t.Helper()
	gin.SetMode(gin.TestMode)
	identity, pool, logs := authtest.StartIdentityServer(t), databasetest.Start(t), &bytes.Buffer{}
	igdbServer := igdbtest.Start(t)
	logger := slog.New(slog.NewJSONHandler(logs, nil))
	return &API{
		Database: pool,
		Logs:     logs,
		IGDB:     igdbServer,
		identity: identity,
		router:   api.NewRouter(logger, identity.Verifier(t), queries.New(pool), igdb.NewClient(igdbServer.Config)),
	}
}

func (a *API) LogIn(t *testing.T, subject string, roles ...string) Client {
	t.Helper()
	token := a.identity.AccessToken(t, subject, roles...)
	return func(method, path, body string) *httptest.ResponseRecorder {
		req := httptest.NewRequest(method, path, strings.NewReader(body))
		req.Header.Set("Authorization", "Bearer "+token)
		w := httptest.NewRecorder()
		a.router.ServeHTTP(w, req)
		return w
	}
}

func (a *API) LogInAdmin(t *testing.T) Client {
	t.Helper()
	return a.LogIn(t, "admin", "game-admin")
}

func AddGame(t *testing.T, admin Client, name string) (id string) {
	t.Helper()
	body, err := json.Marshal(map[string]string{"name": name})
	if err != nil {
		t.Fatal(err)
	}

	return Decode[struct{ ID string }](t, admin(http.MethodPost, "/api/games", string(body)), http.StatusCreated).ID
}

func Decode[T any](t *testing.T, w *httptest.ResponseRecorder, wantStatus int) T {
	t.Helper()
	var value T
	if w.Code != wantStatus {
		t.Fatalf("got %d %s, want %d", w.Code, w.Body, wantStatus)
	}

	if err := json.Unmarshal(w.Body.Bytes(), &value); err != nil {
		t.Fatal(err)
	}

	return value
}
