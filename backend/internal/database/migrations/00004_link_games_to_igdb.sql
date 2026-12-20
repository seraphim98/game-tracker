-- +goose Up
ALTER TABLE games
    ADD COLUMN igdb_id bigint UNIQUE,
    ADD COLUMN release_year integer,
    ADD COLUMN cover_url text;

-- +goose Down
ALTER TABLE games
    DROP COLUMN igdb_id,
    DROP COLUMN release_year,
    DROP COLUMN cover_url;
