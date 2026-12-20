package igdb_test

import (
	"testing"

	"game-tracker/backend/internal/igdb"
)

func TestLoadConfigNeedsBothSettings(t *testing.T) {
	settings := map[string]string{"IGDB_CLIENT_ID": "id", "IGDB_CLIENT_SECRET": "secret"}
	getenv := func(name string) string { return settings[name] }

	cfg, err := igdb.LoadConfig(getenv)
	if err != nil || cfg.ClientID != "id" || cfg.ClientSecret != "secret" {
		t.Errorf("got %v, error %v", cfg.ClientID, err)
	}

	for name, value := range settings {
		settings[name] = ""
		if _, err := igdb.LoadConfig(getenv); err == nil {
			t.Errorf("want an error without %s", name)
		}

		settings[name] = value
	}
}
