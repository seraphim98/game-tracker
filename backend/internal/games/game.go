package games

import (
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/database/queries"
)

type Game struct {
	ID        pgtype.UUID `json:"id"`
	Name      string      `json:"name"`
	Series    pgtype.Text `json:"series"`
	Publisher pgtype.Text `json:"publisher"`
}

func NewGame(row queries.Game) Game {
	return Game{
		ID:        row.ID,
		Name:      row.Name,
		Series:    row.Series,
		Publisher: row.Publisher,
	}
}
