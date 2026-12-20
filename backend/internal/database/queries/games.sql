-- name: SearchGames :many
SELECT * FROM games
WHERE strpos(lower(name), lower(sqlc.arg(search)::text)) > 0
ORDER BY name, id
LIMIT 50;

-- name: GetGame :one
SELECT * FROM games
WHERE id = $1;

-- name: CreateGame :one
INSERT INTO games (name, series, publisher)
VALUES ($1, $2, $3)
RETURNING *;

-- name: UpdateGame :one
UPDATE games
SET name = $2, series = $3, publisher = $4
WHERE id = $1
RETURNING *;

-- name: DeleteGame :execrows
DELETE FROM games
WHERE id = $1;
