package igdb_test

import (
	"context"
	"errors"
	"net/http"
	"reflect"
	"strings"
	"sync"
	"testing"
	"time"

	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/igdb/igdbtest"
)

func TestSearchReadsEveryDetail(t *testing.T) {
	server := igdbtest.Start(t)
	server.Reply(http.StatusOK, igdbtest.Halo)

	found, err := igdb.NewClient(server.Config).Search(t.Context(), "halo")

	want := []igdb.Game{{
		ID:          740,
		Name:        "Halo: Combat Evolved",
		Series:      "Halo",
		Publisher:   "Microsoft Game Studios",
		ReleaseYear: 2001,
		CoverURL:    "https://images.igdb.com/igdb/image/upload/t_cover_big/co2r2r.jpg",
		Genres:      []string{"Shooter", "Adventure"},
		Platforms:   []string{"Xbox", "PC (Microsoft Windows)"},
	}}
	if err != nil || !reflect.DeepEqual(found, want) {
		t.Errorf("got %+v, error %v", found, err)
	}
}

func TestMissingDetailsAreEmpty(t *testing.T) {
	server := igdbtest.Start(t)
	server.Reply(http.StatusOK, `[{"id":1,"name":"Homebrew","collections":[{"name":"Only a collection"}]}]`)

	found, err := igdb.NewClient(server.Config).Game(t.Context(), 1)

	if want := (igdb.Game{ID: 1, Name: "Homebrew", Series: "Only a collection", Genres: []string{}, Platforms: []string{}}); err != nil || !reflect.DeepEqual(found, want) {
		t.Errorf("got %+v, error %v", found, err)
	}
}

func TestSearchTextCannotChangeTheQuery(t *testing.T) {
	server := igdbtest.Start(t)

	if _, err := igdb.NewClient(server.Config).Search(t.Context(), `a"; limit 500; \`); err != nil {
		t.Fatal(err)
	}

	if query := server.Queries()[0]; !strings.HasPrefix(query, `search "a\"; limit 500; \\"; fields `) {
		t.Errorf("sent %s", query)
	}
}

func TestUnknownGame(t *testing.T) {
	if _, err := igdb.NewClient(igdbtest.Start(t).Config).Game(t.Context(), 1); !errors.Is(err, igdb.ErrNotFound) {
		t.Errorf("got %v, want ErrNotFound", err)
	}
}

func TestFailuresAreReported(t *testing.T) {
	for status, body := range map[int]string{
		http.StatusInternalServerError: "",
		http.StatusOK:                  "nonsense",
	} {
		server := igdbtest.Start(t)
		server.Reply(status, body)

		if _, err := igdb.NewClient(server.Config).Search(t.Context(), "halo"); err == nil || errors.Is(err, igdb.ErrBusy) {
			t.Errorf("%d %q: got %v, want another error", status, body, err)
		}
	}
}

func TestIGDBSayingSlowDownMeansBusy(t *testing.T) {
	server := igdbtest.Start(t)
	server.Reply(http.StatusTooManyRequests, "")

	if _, err := igdb.NewClient(server.Config).Search(t.Context(), "halo"); !errors.Is(err, igdb.ErrBusy) {
		t.Errorf("got %v, want ErrBusy", err)
	}
}

func TestRequestsAreSpacedOut(t *testing.T) {
	server := igdbtest.Start(t)
	client := igdb.NewClient(server.Config)

	var group sync.WaitGroup
	for range 6 {
		group.Go(func() {
			if _, err := client.Search(t.Context(), "halo"); err != nil {
				t.Error(err)
			}
		})
	}

	group.Wait()

	times := server.Times()
	if len(times) != 6 {
		t.Fatalf("IGDB got %d requests, want 6", len(times))
	}

	if took := times[5].Sub(times[0]); took < time.Second {
		t.Errorf("6 requests took %v, faster than 4 a second", took)
	}
}

func TestLongQueueMeansBusy(t *testing.T) {
	client := igdb.NewClient(igdbtest.Start(t).Config)
	if _, err := client.Search(t.Context(), "first"); err != nil {
		t.Fatal(err)
	}

	impatient, cancel := context.WithTimeout(t.Context(), 10*time.Millisecond)
	defer cancel()
	if _, err := client.Search(impatient, "second"); !errors.Is(err, igdb.ErrBusy) {
		t.Errorf("got %v, want ErrBusy", err)
	}
}
