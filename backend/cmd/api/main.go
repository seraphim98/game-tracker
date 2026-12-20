package main

import (
	"context"
	"log/slog"
	"net"
	"os"
	"os/signal"
	"syscall"

	"game-tracker/backend/internal/api"
	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/database"
	"game-tracker/backend/internal/database/queries"
	"game-tracker/backend/internal/igdb"
	"game-tracker/backend/internal/logging"
)

const address = ":8080"

func main() {
	if err := run(); err != nil {
		slog.Error("api stopped", "error", err)
		os.Exit(1)
	}
}

func run() error {
	untilStopped, cancel := signal.NotifyContext(context.Background(), os.Interrupt, syscall.SIGTERM)
	defer cancel()

	cfg, err := auth.LoadConfig(os.Getenv)
	if err != nil {
		return err
	}

	igdbConfig, err := igdb.LoadConfig(os.Getenv)
	if err != nil {
		return err
	}

	logger, err := logging.New(os.Stdout, os.Getenv("LOG_FILE"))
	if err != nil {
		return err
	}

	slog.SetDefault(logger)

	pool, err := database.Open(untilStopped, "")
	if err != nil {
		return err
	}

	defer pool.Close()

	listener, err := net.Listen("tcp", address)
	if err != nil {
		return err
	}

	slog.Info("api listening", "address", address, "issuer", cfg.Issuer)
	verifier := auth.NewVerifier(context.Background(), cfg)
	return serve(untilStopped, listener, newServer(api.NewRouter(logger, verifier, queries.New(pool), igdb.NewClient(igdbConfig))))
}
