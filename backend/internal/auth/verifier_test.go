package auth_test

import (
	"crypto/x509"
	"encoding/base64"
	"encoding/json"
	"maps"
	"net/http"
	"net/http/httptest"
	"reflect"
	"strings"
	"testing"
	"time"

	"github.com/go-jose/go-jose/v4"

	"game-tracker/backend/internal/auth"
	"game-tracker/backend/internal/auth/authtest"
)

func TestVerifyAcceptsAccessToken(t *testing.T) {
	server := authtest.StartIdentityServer(t)

	got, err := server.Verifier(t).Verify(t.Context(), server.AccessToken(t, "user-1", "game-admin"))
	if err != nil {
		t.Fatal(err)
	}

	want := auth.User{
		Issuer:  server.Config.Issuer,
		Subject: "user-1",
		Scopes:  []string{"openid", "games:read", "games:write"},
		Roles:   []string{"game-admin"},
	}
	if !reflect.DeepEqual(got, want) {
		t.Errorf("got %+v, want %+v", got, want)
	}
}

func TestVerifyRejectsWrongClaims(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	tests := map[string]struct {
		claim  string
		value  any
		reason string
	}{
		"expired":        {"exp", time.Now().Add(-time.Minute).Unix(), "expired"},
		"no expiry":      {"exp", nil, "expired"},
		"wrong issuer":   {"iss", "https://evil.test", "different provider"},
		"wrong audience": {"aud", "another-api", "expected audience"},
		"no audience":    {"aud", nil, "expected audience"},
		"ID token":       {"typ", "ID", "not an access token"},
		"no subject":     {"sub", nil, "no subject"},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			claims := server.Claims("user-1")
			claims[test.claim] = test.value
			maps.DeleteFunc(claims, func(_ string, value any) bool { return value == nil })

			token := authtest.Sign(t, jose.RS256, server.Key, claims)

			assertRejected(t, server.Verifier(t), token, test.reason)
		})
	}
}

func TestVerifyRejectsForgedTokens(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	claims := server.Claims("user-1")
	publicKey, err := x509.MarshalPKIXPublicKey(server.Key.Public())
	if err != nil {
		t.Fatal(err)
	}

	tests := map[string]struct{ token, reason string }{
		"not a token": {"nonsense", "malformed"},
		"signed with another key": {
			authtest.Sign(t, jose.RS256, authtest.NewKey(t), claims), "failed to verify signature",
		},
		"claims edited after signing": {
			replaceClaims(t, server.AccessToken(t, "user-1"), server.Claims("user-2")), "failed to verify signature",
		},
		"unsigned": {unsignedToken(t, claims), "unexpected signature algorithm"},
		"public key used as a shared secret": {
			authtest.Sign(t, jose.HS256, publicKey, claims), "unexpected signature algorithm",
		},
		"algorithm not allowed": {
			authtest.Sign(t, jose.RS512, server.Key, claims), "unexpected signature algorithm",
		},
	}
	for name, test := range tests {
		t.Run(name, func(t *testing.T) {
			assertRejected(t, server.Verifier(t), test.token, test.reason)
		})
	}
}

func TestVerifyRejectsWhenPublicKeysAreUnavailable(t *testing.T) {
	server := authtest.StartIdentityServer(t)
	broken := httptest.NewServer(http.NotFoundHandler())
	t.Cleanup(broken.Close)
	server.Config.KeysURL = broken.URL

	assertRejected(t, server.Verifier(t), server.AccessToken(t, "user-1"), "get keys failed")
}

func assertRejected(t *testing.T, verifier *auth.Verifier, token, reason string) {
	t.Helper()
	user, err := verifier.Verify(t.Context(), token)
	if err == nil {
		t.Fatalf("token accepted for %+v", user)
	}
	if !strings.Contains(err.Error(), reason) {
		t.Errorf("rejected because %q, want a reason containing %q", err, reason)
	}
}

func encodeClaims(t *testing.T, claims map[string]any) string {
	t.Helper()
	body, err := json.Marshal(claims)
	if err != nil {
		t.Fatal(err)
	}
	return base64.RawURLEncoding.EncodeToString(body)
}

func replaceClaims(t *testing.T, token string, claims map[string]any) string {
	t.Helper()
	parts := strings.Split(token, ".")
	parts[1] = encodeClaims(t, claims)
	return strings.Join(parts, ".")
}

func unsignedToken(t *testing.T, claims map[string]any) string {
	t.Helper()
	header := base64.RawURLEncoding.EncodeToString([]byte(`{"alg":"none"}`))
	return header + "." + encodeClaims(t, claims) + "."
}
