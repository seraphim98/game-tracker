// Package igdbtest provides a pretend IGDB for tests.
package igdbtest

import (
	"io"
	"net/http"
	"net/http/httptest"
	"sync"
	"testing"
	"time"

	"game-tracker/backend/internal/igdb"
)

const (
	accessToken = "igdb-token"

	Halo = `[{"id":740,"name":"Halo: Combat Evolved","first_release_date":1005782400,
		"cover":{"id":1,"image_id":"co2r2r"},"franchises":[{"id":137,"name":"Halo"}],
		"collections":[{"id":173,"name":"Halo collection"}],"genres":[{"id":5,"name":"Shooter"},{"id":31,"name":"Adventure"}],"platforms":[{"id":11,"name":"Xbox"},{"id":6,"name":"PC (Microsoft Windows)"}],"involved_companies":[
		{"publisher":false,"company":{"name":"Bungie"}},{"publisher":true,"company":{"name":"Microsoft Game Studios"}}]}]`
)

type Server struct {
	Config igdb.Config

	lock    sync.Mutex
	status  int
	reply   string
	queries []string
	times   []time.Time
}

func Start(t *testing.T) *Server {
	t.Helper()
	server := &Server{status: http.StatusOK, reply: "[]"}
	routes := http.NewServeMux()
	routes.HandleFunc("POST /token", server.logIn)
	routes.HandleFunc("POST /games", server.games)
	listening := httptest.NewServer(routes)
	t.Cleanup(listening.Close)
	server.Config = igdb.Config{
		ClientID:     "client-id",
		ClientSecret: "client-secret",
		TokenURL:     listening.URL + "/token",
		APIURL:       listening.URL,
	}

	return server
}

func (s *Server) Reply(status int, body string) {
	s.lock.Lock()
	defer s.lock.Unlock()
	s.status, s.reply = status, body
}

func (s *Server) Queries() []string {
	s.lock.Lock()
	defer s.lock.Unlock()
	return append([]string{}, s.queries...)
}

func (s *Server) Times() []time.Time {
	s.lock.Lock()
	defer s.lock.Unlock()
	return append([]time.Time{}, s.times...)
}

func (s *Server) logIn(w http.ResponseWriter, r *http.Request) {
	if r.FormValue("client_id") != "client-id" || r.FormValue("client_secret") != "client-secret" || r.FormValue("grant_type") != "client_credentials" {
		http.Error(w, "wrong login", http.StatusForbidden)
		return
	}

	w.Header().Set("Content-Type", "application/json")
	_, _ = io.WriteString(w, `{"access_token":"`+accessToken+`","expires_in":5000000,"token_type":"bearer"}`)
}

func (s *Server) games(w http.ResponseWriter, r *http.Request) {
	query, _ := io.ReadAll(r.Body)
	s.lock.Lock()
	defer s.lock.Unlock()
	if r.Header.Get("Client-ID") != "client-id" || r.Header.Get("Authorization") != "Bearer "+accessToken {
		http.Error(w, "not logged in", http.StatusUnauthorized)
		return
	}

	s.queries = append(s.queries, string(query))
	s.times = append(s.times, time.Now())
	w.WriteHeader(s.status)
	_, _ = io.WriteString(w, s.reply)
}
