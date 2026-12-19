package auth

import "fmt"

type Config struct {
	Issuer   string
	KeysURL  string
	Audience string
}

func LoadConfig(getenv func(string) string) (Config, error) {
	cfg := Config{
		Issuer:   getenv("OIDC_ISSUER"),
		KeysURL:  getenv("OIDC_KEYS_URL"),
		Audience: getenv("OIDC_AUDIENCE"),
	}
	required := map[string]string{
		"OIDC_ISSUER":   cfg.Issuer,
		"OIDC_KEYS_URL": cfg.KeysURL,
		"OIDC_AUDIENCE": cfg.Audience,
	}
	for name, value := range required {
		if value == "" {
			return Config{}, fmt.Errorf("%s must be set", name)
		}
	}
	return cfg, nil
}
