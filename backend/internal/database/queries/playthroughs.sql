-- name: ListPlaythroughs :many
SELECT sqlc.embed(playthroughs), sqlc.embed(games)
FROM playthroughs
JOIN games ON games.id = playthroughs.game_id
WHERE playthroughs.user_id = $1
ORDER BY coalesce(extract(year FROM playthroughs.started_on), playthroughs.played_year) DESC NULLS LAST,
    playthroughs.started_on DESC NULLS LAST, games.name, playthroughs.id;

-- name: GetPlaythrough :one
SELECT sqlc.embed(playthroughs), sqlc.embed(games)
FROM playthroughs
JOIN games ON games.id = playthroughs.game_id
WHERE playthroughs.id = $1 AND playthroughs.user_id = $2;

-- name: CreatePlaythrough :one
INSERT INTO playthroughs (user_id, game_id, started_on, completed_on, played_year, platform, hours)
VALUES ($1, $2, $3, $4, $5, $6, $7)
RETURNING id;

-- name: UpdatePlaythrough :one
UPDATE playthroughs
SET game_id = $3, started_on = $4, completed_on = $5, played_year = $6, platform = $7, hours = $8
WHERE id = $1 AND user_id = $2
RETURNING id;

-- name: DeletePlaythrough :execrows
DELETE FROM playthroughs
WHERE id = $1 AND user_id = $2;
