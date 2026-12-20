package database

import (
	"context"
	"embed"
	"io/fs"
	"log/slog"

	"github.com/jackc/pgx/v5/pgxpool"
	"github.com/jackc/pgx/v5/stdlib"
	"github.com/pressly/goose/v3"
)

//go:embed migrations/*.sql
var embedded embed.FS

func migrate(ctx context.Context, pool *pgxpool.Pool) error {
	migrations, closeMigrations, err := newMigrations(pool)
	if err != nil {
		return err
	}
	defer closeMigrations()

	applied, err := migrations.Up(ctx)
	for _, migration := range applied {
		slog.Info("migration applied", "file", migration.Source.Path)
	}
	return err
}

func newMigrations(pool *pgxpool.Pool) (*goose.Provider, func() error, error) {
	files, err := fs.Sub(embedded, "migrations")
	if err != nil {
		return nil, nil, err
	}
	db := stdlib.OpenDBFromPool(pool)
	provider, err := goose.NewProvider(goose.DialectPostgres, db, files)
	if err != nil {
		_ = db.Close()
		return nil, nil, err
	}
	return provider, db.Close, nil
}
