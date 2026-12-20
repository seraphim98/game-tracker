# auth

Works out who is making a request from the access token they send, and what that token lets the app do. It doesn't decide whose data they can use.

## Flow

1. `RequireUser` reads the token from the `Authorization: Bearer <token>` header.
2. `Verifier.Verify` checks the token and returns a `User`.
3. Handlers get that user from `CurrentUser`. It panics on a route without `RequireUser`, so a missing check can't go unnoticed.
4. `RequireScope` rejects the request with a 403 if the token doesn't carry the scope the route needs.
5. `RequireRole` does the same for a role, read from the token's `roles` claim.

Roles are fixed when a token is issued. Taking a role away takes effect when the token expires, after 5 minutes at most.

A missing or bad token gets a 401. The response doesn't say why; the reason is in the request's log line.

## Checks

| Check | Stops |
|---|---|
| Signature matches the identity server's public key | Forged or edited tokens |
| Algorithm is RS256, whatever the token says | Unsigned tokens, and public keys used as shared secrets |
| `iss` is our identity server | Tokens from another server or realm |
| `aud` includes this API | Tokens meant for another app |
| `exp` is in the future | Old tokens |
| `typ` is `Bearer` | ID tokens |
| `sub` is present | Tokens that don't identify anyone |

Public keys are downloaded on first use, kept in memory, and fetched again when a token names an unknown key. If they can't be fetched, every token that needs them is rejected.

A user is identified by `Issuer` and `Subject` together, because a subject is only unique within one identity server.

## Configuration

| Variable | Meaning |
|---|---|
| `OIDC_ISSUER` | Must match `iss` exactly, so it is the public address people log in at |
| `OIDC_KEYS_URL` | Where to download public keys; uses Docker's internal network |
| `OIDC_AUDIENCE` | This API's name in `aud` |

The API won't start if any are missing.

## Testing

`authtest` runs a pretend identity server that issues tokens for any user.
