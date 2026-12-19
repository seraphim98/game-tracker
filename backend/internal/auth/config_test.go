package auth_test

import (
	"maps"
	"strings"
	"testing"

	"game-tracker/backend/internal/auth"
)

func TestLoadConfig(t *testing.T) {
	complete := map[string]string{
		"OIDC_ISSUER": "issuer", "OIDC_KEYS_URL": "keys", "OIDC_AUDIENCE": "audience",
	}

	cfg, err := auth.LoadConfig(func(name string) string { return complete[name] })
	if err != nil {
		t.Fatal(err)
	}
	if want := (auth.Config{Issuer: "issuer", KeysURL: "keys", Audience: "audience"}); cfg != want {
		t.Errorf("got %+v, want %+v", cfg, want)
	}

	for missing := range complete {
		t.Run("without "+missing, func(t *testing.T) {
			env := maps.Clone(complete)
			delete(env, missing)
			_, err := auth.LoadConfig(func(name string) string { return env[name] })
			if err == nil || !strings.Contains(err.Error(), missing) {
				t.Errorf("got error %v, want one naming %s", err, missing)
			}
		})
	}
}
