package catalogue

import (
	"context"
	"fmt"

	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/igdb"
)

// FillDetails looks up the genres and platforms of games that were added before those were saved.
func FillDetails(ctx context.Context, database *queries.Queries, client *igdb.Client) (filled int, err error) {
	for {
		ids, err := database.ListIGDBIDsWithoutDetails(ctx, igdb.MostGamesAtOnce)
		if err != nil || len(ids) == 0 {
			return filled, err
		}

		found, err := client.Games(ctx, ids)
		if err != nil {
			return filled, err
		}

		games := make(map[int64]igdb.Game, len(found))
		for _, game := range found {
			games[game.ID] = game
		}

		for _, id := range ids {
			// A game IGDB no longer has gets empty lists, so it isn't asked for again.
			err := database.SetDetails(ctx, queries.SetDetailsParams{
				IgdbID:    id,
				Genres:    append([]string{}, games[id].Genres...),
				Platforms: append([]string{}, games[id].Platforms...),
			})

			if err != nil {
				return filled, fmt.Errorf("save game details: %w", err)
			}

			filled++
		}
	}
}
