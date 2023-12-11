-- Up

ALTER TABLE profiles ADD COLUMN events TEXT NULL;
ALTER TABLE profiles ADD COLUMN customEvents TEXT NULL;

-- Down
