package catalogue

import (
	"context"
	"fmt"

	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/igdb"
)

// FillGenres looks up the genres of games that were added before genres were saved.
func FillGenres(ctx context.Context, database *queries.Queries, client *igdb.Client) (filled int, err error) {
	for {
		ids, err := database.ListIGDBIDsWithoutGenres(ctx, igdb.MostGamesAtOnce)
		if err != nil || len(ids) == 0 {
			return filled, err
		}

		found, err := client.Games(ctx, ids)
		if err != nil {
			return filled, err
		}

		genres := make(map[int64][]string, len(found))
		for _, game := range found {
			genres[game.ID] = game.Genres
		}

		for _, id := range ids {
			// A game IGDB no longer has gets an empty list, so it isn't asked for again.
			if err := database.SetGenres(ctx, queries.SetGenresParams{IgdbID: id, Genres: append([]string{}, genres[id]...)}); err != nil {
				return filled, fmt.Errorf("save genres: %w", err)
			}

			filled++
		}
	}
}
