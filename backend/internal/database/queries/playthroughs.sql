-- name: ListPlaythroughs :many
SELECT sqlc.embed(playthroughs), sqlc.embed(games)
FROM playthroughs
JOIN games ON games.id = playthroughs.game_id
WHERE playthroughs.user_id = $1
ORDER BY playthroughs.started_on DESC NULLS LAST, games.name, playthroughs.id;

-- name: GetPlaythrough :one
SELECT sqlc.embed(playthroughs), sqlc.embed(games)
FROM playthroughs
JOIN games ON games.id = playthroughs.game_id
WHERE playthroughs.id = $1 AND playthroughs.user_id = $2;

-- name: CreatePlaythrough :one
INSERT INTO playthroughs (user_id, game_id, started_on, completed_on)
VALUES ($1, $2, $3, $4)
RETURNING id;

-- name: UpdatePlaythrough :one
UPDATE playthroughs
SET game_id = $3, started_on = $4, completed_on = $5
WHERE id = $1 AND user_id = $2
RETURNING id;

-- name: DeletePlaythrough :execrows
DELETE FROM playthroughs
WHERE id = $1 AND user_id = $2;
