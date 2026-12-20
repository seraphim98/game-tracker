package playthroughs

import (
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/games"
)

type Playthrough struct {
	ID          pgtype.UUID `json:"id"`
	Game        games.Game  `json:"game"`
	StartedOn   pgtype.Date `json:"startedOn"`
	CompletedOn pgtype.Date `json:"completedOn"`
	PlayedYear  pgtype.Int4 `json:"playedYear"`
	Platform    pgtype.Text `json:"platform"`
	Hours       pgtype.Int4 `json:"hours"`
}

func newPlaythrough(row queries.Playthrough, game queries.Game) Playthrough {
	return Playthrough{
		ID:          row.ID,
		Game:        games.NewGame(game),
		StartedOn:   row.StartedOn,
		CompletedOn: row.CompletedOn,
		PlayedYear:  row.PlayedYear,
		Platform:    row.Platform,
		Hours:       row.Hours,
	}
}
