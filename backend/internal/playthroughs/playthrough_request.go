package playthroughs

import (
	"errors"
	"fmt"
	"strings"

	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/games"
)

const (
	earliestYear = 1950
	latestYear   = 2100
	mostHours    = 10000
)

type playthroughRequest struct {
	GameID      pgtype.UUID `json:"gameId"`
	StartedOn   pgtype.Date `json:"startedOn"`
	CompletedOn pgtype.Date `json:"completedOn"`
	PlayedYear  pgtype.Int4 `json:"playedYear"`
	Platform    pgtype.Text `json:"platform"`
	Hours       pgtype.Int4 `json:"hours"`
}

func (r *playthroughRequest) validate() error {
	switch {
	case !r.GameID.Valid:
		return errors.New("gameId is required")
	case isInfinite(r.StartedOn) || isInfinite(r.CompletedOn):
		return errors.New("dates must be real dates")
	case r.StartedOn.Valid && r.CompletedOn.Valid && r.CompletedOn.Time.Before(r.StartedOn.Time):
		return errors.New("completedOn is before startedOn")
	case r.PlayedYear.Valid && (r.StartedOn.Valid || r.CompletedOn.Valid):
		return errors.New("use either playedYear or dates, not both")
	case r.PlayedYear.Valid && (r.PlayedYear.Int32 < earliestYear || r.PlayedYear.Int32 > latestYear):
		return fmt.Errorf("playedYear must be between %d and %d", earliestYear, latestYear)
	case r.Hours.Valid && (r.Hours.Int32 < 1 || r.Hours.Int32 > mostHours):
		return fmt.Errorf("hours must be between 1 and %d", mostHours)
	case r.Platform.Valid && strings.TrimSpace(r.Platform.String) == "":
		return errors.New("platform must be a name or null")
	}

	return games.ValidateText("platform", r.Platform.String)
}

func isInfinite(date pgtype.Date) bool {
	return date.InfinityModifier != pgtype.Finite
}
