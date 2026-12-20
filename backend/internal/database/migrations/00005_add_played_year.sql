-- +goose Up
ALTER TABLE playthroughs
    ADD COLUMN played_year integer CHECK (played_year BETWEEN 1950 AND 2100),
    ADD CONSTRAINT year_or_dates CHECK (played_year IS NULL OR (started_on IS NULL AND completed_on IS NULL));

-- +goose Down
ALTER TABLE playthroughs DROP COLUMN played_year;
