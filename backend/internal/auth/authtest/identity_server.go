// Package authtest provides a pretend identity server for tests.
package authtest

import (
	"crypto/rand"
	"crypto/rsa"
	"encoding/json"
	"net/http"
	"net/http/httptest"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"
	"github.com/go-jose/go-jose/v4/jwt"

	"game-tracker/backend/internal/auth"
)

const keyID = "test-key"

type IdentityServer struct {
	Key    *rsa.PrivateKey
	Config auth.Config
}

func StartIdentityServer(t *testing.T) *IdentityServer {
	t.Helper()
	key := NewKey(t)
	server := httptest.NewServer(http.HandlerFunc(func(w http.ResponseWriter, _ *http.Request) {
		_ = json.NewEncoder(w).Encode(jose.JSONWebKeySet{Keys: []jose.JSONWebKey{
			{Key: key.Public(), KeyID: keyID, Algorithm: string(jose.RS256), Use: "sig"},
		}})
	}))
	t.Cleanup(server.Close)

	return &IdentityServer{Key: key, Config: auth.Config{
		Issuer:   "https://identity.test",
		KeysURL:  server.URL,
		Audience: "test-api",
	}}
}

func (s *IdentityServer) Verifier(t *testing.T) *auth.Verifier {
	return auth.NewVerifier(t.Context(), s.Config)
}

func (s *IdentityServer) Claims(subject string) map[string]any {
	return map[string]any{
		"iss":   s.Config.Issuer,
		"aud":   s.Config.Audience,
		"sub":   subject,
		"typ":   "Bearer",
		"scope": "openid games:read games:write",
		"exp":   time.Now().Add(5 * time.Minute).Unix(),
	}
}

func (s *IdentityServer) AccessToken(t *testing.T, subject string, roles ...string) string {
	t.Helper()
	claims := s.Claims(subject)
	claims["roles"] = roles
	return Sign(t, jose.RS256, s.Key, claims)
}

func NewKey(t *testing.T) *rsa.PrivateKey {
	t.Helper()
	key, err := rsa.GenerateKey(rand.Reader, 2048)
	if err != nil {
		t.Fatal(err)
	}
	return key
}

func Sign(t *testing.T, algorithm jose.SignatureAlgorithm, key any, claims map[string]any) string {
	t.Helper()
	signer, err := jose.NewSigner(jose.SigningKey{Algorithm: algorithm, Key: key},
		(&jose.SignerOptions{}).WithHeader("kid", keyID))
	if err != nil {
		t.Fatal(err)
	}
	token, err := jwt.Signed(signer).Claims(claims).Serialize()
	if err != nil {
		t.Fatal(err)
	}
	return token
}
