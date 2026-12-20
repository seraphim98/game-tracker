package users

import (
	"sync"
	"testing"

	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/database/databasetest"
	"game-tracker/backend/internal/database/queries"
)

func TestIDIsStableAndUniquePerPerson(t *testing.T) {
	database := queries.New(databasetest.Start(t))
	seen := map[pgtype.UUID]auth.User{}

	for _, user := range []auth.User{
		{Issuer: "issuer-1", Subject: "alice"},
		{Issuer: "issuer-1", Subject: "bob"},
		{Issuer: "issuer-2", Subject: "alice"},
	} {
		first, err := ID(t.Context(), database, user)
		if err != nil {
			t.Fatal(err)
		}
		second, err := ID(t.Context(), database, user)
		if err != nil || first != second {
			t.Errorf("%+v: got %v then %v, %v", user, first, second, err)
		}
		if other, taken := seen[first]; taken {
			t.Errorf("%+v and %+v share an ID", user, other)
		}
		seen[first] = user
	}
}

func TestSimultaneousFirstRequestsGetTheSameID(t *testing.T) {
	database := queries.New(databasetest.Start(t))
	ids := make([]pgtype.UUID, 20)

	var group sync.WaitGroup
	for i := range ids {
		group.Go(func() {
			id, err := ID(t.Context(), database, auth.User{Issuer: "issuer", Subject: "alice"})
			if err != nil {
				t.Error(err)
			}
			ids[i] = id
		})
	}
	group.Wait()

	for _, id := range ids {
		if id != ids[0] {
			t.Fatalf("got different IDs: %v", ids)
		}
	}
}
