-- +goose Up
CREATE TABLE users (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    issuer text NOT NULL,
    subject text NOT NULL,
    UNIQUE (issuer, subject)
);

CREATE TABLE games (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id uuid NOT NULL REFERENCES users (id),
    name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
    started_on date,
    completed_on date,
    CONSTRAINT completed_after_started CHECK (completed_on >= started_on)
);

CREATE INDEX games_user_id ON games (user_id);

-- +goose Down
DROP TABLE games;
DROP TABLE users;
