-- Up

ALTER TABLE nouns
    ADD COLUMN classInstance TEXT NULL;

-- Down

ALTER TABLE nouns
    DROP COLUMN classInstance;
