-- name: FindUserID :one
SELECT id FROM users
WHERE issuer = $1 AND subject = $2;

-- name: CreateUser :one
INSERT INTO users (issuer, subject)
VALUES ($1, $2)
ON CONFLICT (issuer, subject) DO UPDATE SET subject = excluded.subject
RETURNING id;
