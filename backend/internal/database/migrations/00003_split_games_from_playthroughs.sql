-- +goose Up
ALTER TABLE games RENAME TO playthroughs;
ALTER INDEX games_pkey RENAME TO playthroughs_pkey;
ALTER INDEX games_user_id RENAME TO playthroughs_user_id;
ALTER TABLE playthroughs RENAME CONSTRAINT games_user_id_fkey TO playthroughs_user_id_fkey;

CREATE TABLE games (
    id uuid PRIMARY KEY DEFAULT uuidv7(),
    name text NOT NULL CHECK (char_length(name) BETWEEN 1 AND 200),
    series text CHECK (char_length(series) BETWEEN 1 AND 200),
    publisher text CHECK (char_length(publisher) BETWEEN 1 AND 200)
);

INSERT INTO games (name)
SELECT DISTINCT ON (lower(name)) name FROM playthroughs
ORDER BY lower(name), id;

ALTER TABLE playthroughs ADD COLUMN game_id uuid;
UPDATE playthroughs SET game_id = games.id
FROM games WHERE lower(games.name) = lower(playthroughs.name);
ALTER TABLE playthroughs ALTER COLUMN game_id SET NOT NULL;
ALTER TABLE playthroughs ADD CONSTRAINT playthroughs_game_id_fkey FOREIGN KEY (game_id) REFERENCES games (id);
ALTER TABLE playthroughs DROP COLUMN name;
CREATE INDEX playthroughs_game_id ON playthroughs (game_id);

-- +goose Down
ALTER TABLE playthroughs ADD COLUMN name text CHECK (char_length(name) BETWEEN 1 AND 200);
UPDATE playthroughs SET name = games.name
FROM games WHERE games.id = playthroughs.game_id;
ALTER TABLE playthroughs ALTER COLUMN name SET NOT NULL;
ALTER TABLE playthroughs DROP COLUMN game_id;
DROP TABLE games;

ALTER TABLE playthroughs RENAME CONSTRAINT playthroughs_user_id_fkey TO games_user_id_fkey;
ALTER INDEX playthroughs_user_id RENAME TO games_user_id;
ALTER INDEX playthroughs_pkey RENAME TO games_pkey;
ALTER TABLE playthroughs RENAME TO games;
