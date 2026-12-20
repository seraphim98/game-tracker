-- +goose Up
ALTER TABLE users ALTER COLUMN id SET DEFAULT uuidv7();
ALTER TABLE games ALTER COLUMN id SET DEFAULT uuidv7();

-- +goose Down
ALTER TABLE games ALTER COLUMN id SET DEFAULT gen_random_uuid();
ALTER TABLE users ALTER COLUMN id SET DEFAULT gen_random_uuid();
