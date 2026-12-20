package games

import (
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/database/queries"
)

type Game struct {
	ID          pgtype.UUID `json:"id"`
	IGDBID      pgtype.Int8 `json:"igdbId"`
	ReleaseYear pgtype.Int4 `json:"releaseYear"`
	CoverURL    pgtype.Text `json:"coverUrl"`
	Genres      []string    `json:"genres"`
	Platforms   []string    `json:"platforms"`
	Name        string      `json:"name"`
	Series      pgtype.Text `json:"series"`
	Publisher   pgtype.Text `json:"publisher"`
}

func NewGame(row queries.Game) Game {
	return Game{
		ID:          row.ID,
		IGDBID:      row.IgdbID,
		ReleaseYear: row.ReleaseYear,
		CoverURL:    row.CoverUrl,
		Genres:      append([]string{}, row.Genres...),
		Platforms:   append([]string{}, row.Platforms...),
		Name:        row.Name,
		Series:      row.Series,
		Publisher:   row.Publisher,
	}
}
