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

-- name: FindGameByIGDBID :one
SELECT * FROM games
WHERE igdb_id = sqlc.arg(igdb_id)::bigint;

-- name: AddIGDBGame :one
INSERT INTO games (igdb_id, name, series, publisher, release_year, cover_url, genres, platforms)
VALUES (sqlc.arg(igdb_id)::bigint, $1, $2, $3, $4, $5, $6, $7)
ON CONFLICT (igdb_id) DO UPDATE SET igdb_id = excluded.igdb_id
RETURNING *;

-- name: ListIGDBIDsWithoutDetails :many
SELECT igdb_id::bigint FROM games
WHERE igdb_id IS NOT NULL AND (genres IS NULL OR platforms IS NULL)
ORDER BY igdb_id
LIMIT $1;

-- name: SetDetails :exec
UPDATE games
SET genres = $1, platforms = $2
WHERE igdb_id = sqlc.arg(igdb_id)::bigint;
