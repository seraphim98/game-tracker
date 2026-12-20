-- +goose Up
ALTER TABLE users ADD COLUMN picture text CHECK (picture ~ '^[a-z]{1,30}$');

-- +goose Down
ALTER TABLE users DROP COLUMN picture;
