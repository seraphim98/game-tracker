# Game Tracker

Read `README.md` first. It has the plan, architecture, authorisation rules and the reasons behind each choice. Update it when a step is finished or a decision changes.

Follow `frontend/design/DESIGN.md` for how the app looks, and ask me before inventing anything it leaves open.

## Working with me

- I'm learning authorisation and identity servers through this project. Explain how things work and why as we go.
- Leave Claude attribution out of commits and pull requests.
- Don't make assumptions, when uncertain ask me for clarification.
- Ensure all code has corresponding unit tests.


## Code style

- Put each type in a file named after it, with the functions and methods that belong to it. Don't collect unrelated types in a `types.go`.
- Go tests sit next to the code they test.
- Use descriptive variable names. One-letter names are only for Go's usual conventions, such as `c` (Gin context), `w` and `r` (HTTP response and request), `t` (test), `i` (index) and method receivers.
- Prefer an established library over hand-written parsing or security logic, even when the hand-written version is short.
- Keep code comments to a minimal. If I can't understand the code without comments it should be rewritten.
- Document in the folder the core logic. I don't want documentation that is mostly just discussions we have had outside of the root README.
- Blank lines after closing `}`

## Security rules

- New API endpoints go in the `private` group in `backend/internal/api/router.go`. Only make one public if I've agreed to it.
- Take the user's identity from `auth.CurrentUser`, never from the request.
- Every endpoint that touches someone's data needs a test where a different user tries to use it.
- Anything specific to Keycloak stays in `backend/internal/auth` or in configuration, so that moving to Cognito stays a small change.
- Never commit or print the contents of `.env`. Don't mount the Docker socket in the devcontainer.

## Commands

In the devcontainer, from `backend`:

- Test: `go test ./...`
- Check: `go vet ./...` and `gofmt -l .`

From `frontend`:

- Test: `npm test`
- Check: `npm run check`

Docker isn't available in the devcontainer. Ask me to run these from Windows, in the project folder:

- Apply changes: `docker compose up -d --build --wait`
- Reload the Caddyfile: `docker compose restart proxy`

Never suggest `--remove-orphans`: it would delete the devcontainer.

`keycloak/realm.json` is applied on every `docker compose up`, so change Keycloak's settings there, not in the console. `db/init` is only read when the database is empty, so editing it doesn't change a running setup.
