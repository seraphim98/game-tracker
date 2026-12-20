package users

import (
	"context"
	"errors"

	"github.com/jackc/pgx/v5"
	"github.com/jackc/pgx/v5/pgtype"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/database/queries"
)

func ID(ctx context.Context, database *queries.Queries, user auth.User) (pgtype.UUID, error) {
	id, err := database.FindUserID(ctx, queries.FindUserIDParams{Issuer: user.Issuer, Subject: user.Subject})
	if errors.Is(err, pgx.ErrNoRows) {
		return database.CreateUser(ctx, queries.CreateUserParams{Issuer: user.Issuer, Subject: user.Subject})
	}
	return id, err
}
