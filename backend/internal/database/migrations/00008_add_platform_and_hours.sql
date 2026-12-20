-- +goose Up
-- NULL means IGDB hasn't been asked yet. An empty list means it has none.
ALTER TABLE games ADD COLUMN platforms text[];

ALTER TABLE playthroughs
    ADD COLUMN platform text CHECK (platform <> ''),
    ADD COLUMN hours integer CHECK (hours BETWEEN 1 AND 10000);

-- +goose Down
ALTER TABLE playthroughs DROP COLUMN hours, DROP COLUMN platform;
ALTER TABLE games DROP COLUMN platforms;
