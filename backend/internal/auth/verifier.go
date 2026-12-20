package auth

import (
	"context"
	"errors"
	"fmt"
	"strings"

	"github.com/coreos/go-oidc/v3/oidc"
)

const accessTokenType = "Bearer"

type Verifier struct {
	tokens *oidc.IDTokenVerifier
}

type accessTokenClaims struct {
	Type  string   `json:"typ"`
	Scope string   `json:"scope"`
	Roles []string `json:"roles"`
}

func NewVerifier(ctx context.Context, cfg Config) *Verifier {
	publicKeys := oidc.NewRemoteKeySet(ctx, cfg.KeysURL)
	return &Verifier{
		tokens: oidc.NewVerifier(cfg.Issuer, publicKeys, &oidc.Config{
			ClientID:             cfg.Audience,
			SupportedSigningAlgs: []string{oidc.RS256},
		}),
	}
}

func (v *Verifier) Verify(ctx context.Context, rawToken string) (User, error) {
	token, err := v.tokens.Verify(ctx, rawToken)
	if err != nil {
		return User{}, err
	}

	var claims accessTokenClaims
	if err := token.Claims(&claims); err != nil {
		return User{}, fmt.Errorf("read claims: %w", err)
	}

	if claims.Type != accessTokenType {
		return User{}, fmt.Errorf("not an access token: typ is %q", claims.Type)
	}

	if token.Subject == "" {
		return User{}, errors.New("token has no subject")
	}

	return User{
		Issuer:  token.Issuer,
		Subject: token.Subject,
		Scopes:  strings.Fields(claims.Scope),
		Roles:   claims.Roles,
	}, nil
}
