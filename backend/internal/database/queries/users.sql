-- name: FindUserID :one
SELECT id FROM users
WHERE issuer = $1 AND subject = $2;

-- name: CreateUser :one
INSERT INTO users (issuer, subject)
VALUES ($1, $2)
ON CONFLICT (issuer, subject) DO UPDATE SET subject = excluded.subject
RETURNING id;

-- name: GetPicture :one
SELECT picture FROM users
WHERE id = $1;

-- name: SetPicture :one
UPDATE users
SET picture = $2
WHERE id = $1
RETURNING picture;
