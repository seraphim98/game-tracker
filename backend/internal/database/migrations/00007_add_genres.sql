-- +goose Up
-- NULL means IGDB hasn't been asked yet. An empty list means it has none.
ALTER TABLE games ADD COLUMN genres text[];

-- +goose Down
ALTER TABLE games DROP COLUMN genres;
