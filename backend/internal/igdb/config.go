package igdb

import "fmt"

type Config struct {
	ClientID     string
	ClientSecret string
	TokenURL     string
	APIURL       string
}

func LoadConfig(getenv func(string) string) (Config, error) {
	cfg := Config{
		ClientID:     getenv("IGDB_CLIENT_ID"),
		ClientSecret: getenv("IGDB_CLIENT_SECRET"),
		TokenURL:     "https://id.twitch.tv/oauth2/token",
		APIURL:       "https://api.igdb.com/v4",
	}

	if cfg.ClientID == "" || cfg.ClientSecret == "" {
		return Config{}, fmt.Errorf("IGDB_CLIENT_ID and IGDB_CLIENT_SECRET must be set")
	}

	return cfg, nil
}
