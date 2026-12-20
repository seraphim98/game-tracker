# Game Tracker

A web app for recording the games I've played, with when I started and finished each one. It replaces a list kept in a note.

**Status: step 4 of 5 is finished.** HTTPS, Keycloak login and the devcontainer work on this PC, though logging in from a phone is still to be checked. The API runs behind Caddy and checks tokens and stores each person's playthroughs privately, using a list of games shared by everyone. The React app is in use, and the old note has been moved into it.

## Goals

- Store the list in a database, behind an API, with a web front end.
- Run on one PC and be reachable only from the home WiFi network.
- Get authentication and authorisation right first, and learn how they work along the way.
- Keep a clear route to a serverless setup on AWS.

### Not in the first version

- Reviews and ratings (planned later; each will belong to one user and one game)
- Importing the existing note (entries will be retyped through the app)
- Editing someone else's list, or sharing single games
- Admin features, apart from managing the shared list of games
- The AWS deployment itself

## Architecture

| Container | Technology | Job |
|---|---|---|
| `frontend` | TypeScript, React | The user interface |
| `backend` | Go, Gin | The API, and all authorisation decisions |
| `db` | Postgres | Game data, plus a separate database for Keycloak |
| `keycloak` | Keycloak | Identity server: login pages, passwords, tokens |
| `proxy` | Caddy | HTTPS, and the only way in from the network |

Docker Compose runs everything. Caddy serves it all from the address set as `APP_HOST` in `.env`, such as `https://your-pc.broadband`. This is a name the home router already provides:

| Path | Goes to |
|---|---|
| `/` | `frontend` |
| `/api` | `backend` |
| `/auth` | `keycloak` |

Only Caddy can be opened to the network, on ports 80 and 443, and it listens on this PC only until `LISTEN_ADDRESS` is changed. Postgres isn't published at all, and the Keycloak admin console is only available on the PC itself.

HTTPS is required even at home, because browsers disable the cryptography the login needs on plain `http://` network addresses. Caddy creates its own local certificate authority (CA) and uses it to sign the server certificate. Each device has to trust the CA's root certificate once.

The CA's private key must never leave the PC or be committed: anyone holding it could impersonate any website to the devices that trust it. Only the root certificate, which is public, is copied to devices.

## Authentication: who are you?

Login uses OpenID Connect, with the authorization code flow and PKCE. The app never sees a password.

```mermaid
sequenceDiagram
    participant R as React
    participant K as Keycloak
    participant G as Go API
    R->>R: Create a random verifier and hash it
    R->>K: Redirect to login, sending the hash
    K->>R: Redirect back with a one-time code
    R->>K: Send the code and the original verifier
    K->>R: Return tokens
    R->>G: Call the API with the access token
    G->>G: Verify the token, then check permissions
    G->>R: Return data
```

- The front end uses an established OIDC library, not hand-written login code.
- Keycloak rejects logins that don't use PKCE.
- Tokens are held in memory only, never in `localStorage`. Reloading the page gets new ones through the existing Keycloak session. The code is in `frontend/src/auth`.
- Access tokens are short-lived.

On every request, the API checks the access token's signature (against Keycloak's public keys), issuer, audience and expiry. It does not accept ID tokens. The code is in `backend/internal/auth`.

## Authorisation: what are you allowed to do?

The API makes every authorisation decision. Hiding a button in React is for usability only, since anyone can call an API without the UI.

| Check | Failure |
|---|---|
| Is there a valid token? | 401 |
| Does it carry the needed scope (`games:read` or `games:write`)? | 403 |
| Does this user have access to this list? | See below |
| To change the shared games: does this user have the `game-admin` role? | 403 |

| User | View | Edit |
|---|---|---|
| Owner | Yes | Yes |
| Shared with | Yes | 403 |
| Anyone else | 404 | 404 |

Strangers get 404, not 403, so the API doesn't reveal what exists. Admins are strangers too: the role only covers the shared games.

A scope says what the app may do for someone. A role says what that person may do. Changing the shared games needs both `games:write` and `game-admin`.

### Rules for the API

- Deny by default: every endpoint needs a valid token unless deliberately made public.
- Take the user's identity only from the verified token, never from the request.
- Validate all input, even if the front end already does.
- Limit request size and rate. Each user gets 300 requests a minute, 30 of them for looking up games.

## Data model

**`users`**: one row per person, created on their first API request.

| Column | Notes |
|---|---|
| `id` | Our own ID, used by every other table |
| `issuer`, `subject` | The identity server and its ID for this person; unique together |
| `picture` | Optional; the name of a built-in profile picture |

Game data never refers to a Keycloak ID. Changing identity server means relinking users, not rewriting their games.

**`games`**: one list shared by everyone. Anyone can add a real game from IGDB; only admins can add others, or change them.

| Column | Notes |
|---|---|
| `id` | |
| `name` | Required; not unique, as different games can share a name |
| `series`, `publisher` | Optional, for grouping |
| `igdb_id` | Unique; empty for games an admin added by hand |
| `genres` | A list from IGDB; empty until IGDB has been asked, which happens when the API starts |
| `release_year`, `cover_url` | Optional, copied from IGDB |

**`playthroughs`**: one person playing one game. A replay is another row.

| Column | Notes |
|---|---|
| `id` | |
| `user_id` | The owner |
| `game_id` | A game with playthroughs can't be deleted |
| `started_on` | Optional date |
| `completed_on` | Optional date; can't be before `started_on` |
| `played_year` | Optional; used instead of the dates when only the year is known, and shown as completed |

**`list_shares`**: gives one user read-only access to another's whole list.

| Column | Notes |
|---|---|
| `owner_id`, `viewer_id` | Unique together; can't be the same user |

## Build plan

Each step is finished when its check passes.

| Step | Work | Check |
|---|---|---|
| 1 | Devcontainer, Compose, HTTPS, Keycloak | Log in to Keycloak over HTTPS from a phone on the WiFi |
| 2 | Token checks in Go | Tests show expired, forged, wrong-issuer and wrong-audience tokens get 401 |
| 3 | Games API | Tests show one user can't read, edit or delete another's playthroughs, and only admins can change games |
| 4 | React login, games list, add/edit form | The old note can be retyped comfortably, several games in a row |
| 5 | Read-only list sharing | Tests show a viewer can read but not edit, and loses access when the share is removed |

Keycloak's configuration is kept in the repository so it can be rebuilt from scratch. Passwords and other secrets are not.

## Development environment

Development happens in a devcontainer, which limits tools and AI assistants to this project instead of the whole PC. It joins the same Docker network as Postgres and Keycloak, and has no access to Docker itself, since that would undo the isolation. `docker compose` is run from Windows.

Requirements:

- Docker Desktop, using WSL 2
- VS Code with the Dev Containers extension

## Setup

Run these from Windows, in the project folder.

1. Copy `.env.example` to `.env` and fill in the passwords.
2. Start everything: `docker compose up -d --wait`
3. Copy out the root certificate: `docker compose cp proxy:/data/caddy/pki/authorities/local/root.crt certs/game-tracker-root.crt`
4. Trust it on this PC: `certutil -user -addstore Root certs\game-tracker-root.crt`
5. Create a user at <http://localhost:8081/auth/admin>. Log in as `admin` with `KEYCLOAK_ADMIN_PASSWORD` from `.env`, switch to the `game-tracker` realm, and add the user and their password there. To let them manage the shared games, assign the `game-admin` role under **Role mapping**.

To develop, run **Dev Containers: Reopen in Container** in VS Code. Run the API's tests there, from `backend`, with `go test ./...`. They use their own Postgres, `test-db`, which is separate from the real one and is kept in memory. Run the front end's from `frontend`, with `npm ci` the first time and then `npm test`.

After changing the API, the front end or `proxy/Caddyfile`, run `docker compose up -d --build --wait` and then `docker compose restart proxy` from Windows.

`keycloak/realm.json` holds Keycloak's settings. The `keycloak-config` container applies it on every `docker compose up`, so change the file, not the admin console: settings the file covers are put back. Users, and who has which role, aren't in the file and are managed in the console.

`db/init` is only read when the database is empty. Later changes to it don't affect an existing setup.

`realm.json` includes Keycloak's built-in `account` and `account-console` clients because it defines its own client scopes. Without them, Keycloak creates those clients with no scopes, and the account page returns 403.

### Reading the logs

The API's logs are saved in `logs/api.log`, one JSON object per line. Each request has an `id`, which is also in the response's `X-Request-Id` header. From Windows, in the project folder:

- Follow them live: `Get-Content logs\api.log -Wait -Tail 20`
- Show only problems: `Get-Content logs\api.log | ConvertFrom-Json | Where-Object level -ne INFO | Format-List time, level, msg, id, user`

For the other containers, use `docker compose logs -f keycloak` (or `proxy`, or `db`). Those are lost when the container is replaced.

### Opening the app to the WiFi

The app's address points to the PC's WiFi address, so this is also needed to use it in a browser on the PC.

1. In PowerShell **as administrator**, mark the WiFi as a home network and allow only devices on it:

   ```powershell
   Set-NetConnectionProfile -InterfaceAlias WiFi -NetworkCategory Private
   New-NetFirewallRule -DisplayName "Game Tracker" -Direction Inbound -Action Allow -Protocol TCP -LocalPort 80,443 -Profile Private -RemoteAddress LocalSubnet
   ```

2. Turn off the broad rule for Docker, which allows connections on public networks: `Disable-NetFirewallRule -DisplayName "com.docker.backend.exe"`
3. Set `LISTEN_ADDRESS=0.0.0.0` in `.env` and run `docker compose up -d --wait`.
4. Install `certs/game-tracker-root.crt` on each device.
5. On the device, log in at `https://your-pc.broadband/auth/realms/game-tracker/account`, using your `APP_HOST`.

To close it again, set `LISTEN_ADDRESS=127.0.0.1` and run `docker compose up -d --wait` again. Never forward these ports on the router.

## Moving to AWS

| Local | Likely AWS equivalent |
|---|---|
| `frontend` | S3 and CloudFront |
| `backend` | Lambda and API Gateway |
| `db` | Aurora Serverless or RDS |
| `keycloak` | Cognito |
| `proxy` | CloudFront and API Gateway, with Route 53 for DNS |

To keep this practical, the backend treats the identity server as configuration. Cognito's tokens differ slightly: access tokens may identify the app by `client_id` instead of an audience, and custom scopes have a prefix. Those differences should stay inside the token-checking code.

The database must run Postgres 18 or later, because IDs are made with `uuidv7()`.

The limits on requests, for each user and to IGDB, are counted in the API's memory. Lambda runs several copies, so they will need a shared count.

Automated builds (CI) are also left until then. They will need a Postgres for the Go tests, with its address in `TEST_DATABASE_URL`.

## Decisions

| Decision | Why | Alternative |
|---|---|---|
| Keycloak | Teaches standard OAuth/OIDC and runs locally | Logins built in Go: simpler, but teaches less and gets replaced on AWS |
| Tokens in React's memory | Every step is visible, and it suits API Gateway's token checks | Go holds the tokens and the browser gets a secure cookie: safer against malicious scripts, but needs sessions and CSRF protection |
| Local CA and router-provided name | Free, and nothing about the network is published | A real domain with public certificates: no setup on each device, but a yearly cost and a public record of the name |
| keycloak-config-cli | Keycloak's settings are kept in Git and applied every time | Terraform: better suited to AWS, but needs a state file, and Cognito would need its own definitions anyway |
| IGDB | Has names, series, publishers and covers for games on every platform, and encourages storing them | SteamGridDB: art only. SteamDB: no API |
| Accounts created by hand | Only a few people at home need one, and Keycloak can't check email addresses without a mail server | Open sign-up: to be reconsidered for AWS, with verified email addresses |
| Docker Compose | Enough for a few containers on one PC | Kubernetes: built for problems this project doesn't have |

## Open questions

- **Sharing:** how does an owner pick who to share with, such as by email or an invite link?
