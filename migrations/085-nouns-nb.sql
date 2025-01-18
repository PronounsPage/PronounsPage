-- Up

ALTER TABLE nouns
    ADD COLUMN nb TEXT AFTER neutr NOT NULL DEFAULT '';
ALTER TABLE nouns
    ADD COLUMN nbPl TEXT AFTER neutrPl NOT NULL DEFAULT '';

-- Down
