package playthroughs

import (
	"errors"

	"github.com/jackc/pgx/v5/pgtype"
)

type playthroughRequest struct {
	GameID      pgtype.UUID `json:"gameId"`
	StartedOn   pgtype.Date `json:"startedOn"`
	CompletedOn pgtype.Date `json:"completedOn"`
}

func (r *playthroughRequest) validate() error {
	switch {
	case !r.GameID.Valid:
		return errors.New("gameId is required")
	case isInfinite(r.StartedOn) || isInfinite(r.CompletedOn):
		return errors.New("dates must be real dates")
	case r.StartedOn.Valid && r.CompletedOn.Valid && r.CompletedOn.Time.Before(r.StartedOn.Time):
		return errors.New("completedOn is before startedOn")
	}
	return nil
}

func isInfinite(date pgtype.Date) bool {
	return date.InfinityModifier != pgtype.Finite
}
