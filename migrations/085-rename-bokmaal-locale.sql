-- This migration renames the 'no' locale to 'nb' in all tables where it is used.
-- When the Bokmål locale was created, the "no" language code was used. However,
-- "no" refers to the macrolanguage, Norwegian, not an individual language. "nb",
-- which stands for "norsk bokmål", is the correct language code for Bokmål.

-- Up

UPDATE blog_reactions
SET locale = 'nb'
WHERE locale = 'no';

UPDATE census
SET locale = 'nb'
WHERE locale = 'no';

UPDATE census_deduplication
SET locale = 'nb'
WHERE locale = 'no';

UPDATE downloads
SET locale = 'nb'
WHERE locale = 'no';

UPDATE inclusive
SET locale = 'nb'
WHERE locale = 'no';

UPDATE names
SET locale = 'nb'
WHERE locale = 'no';

UPDATE nouns
SET locale = 'nb'
WHERE locale = 'no';

UPDATE profiles
SET locale = 'nb'
WHERE locale = 'no';

UPDATE sources
SET locale = 'nb'
WHERE locale = 'no';

UPDATE stats
SET locale = 'nb'
WHERE locale = 'no';

UPDATE subscriptions
SET locale = 'nb'
WHERE locale = 'no';

UPDATE terms
SET locale = 'nb'
WHERE locale = 'no';

UPDATE translations
SET locale = 'nb'
WHERE locale = 'no';

-- Down

UPDATE blog_reactions
SET locale = 'no'
WHERE locale = 'nb';

UPDATE census
SET locale = 'no'
WHERE locale = 'nb';

UPDATE census_deduplication
SET locale = 'no'
WHERE locale = 'nb';

UPDATE downloads
SET locale = 'no'
WHERE locale = 'nb';

UPDATE inclusive
SET locale = 'no'
WHERE locale = 'nb';

UPDATE names
SET locale = 'no'
WHERE locale = 'nb';

UPDATE nouns
SET locale = 'no'
WHERE locale = 'nb';

UPDATE profiles
SET locale = 'no'
WHERE locale = 'nb';

UPDATE sources
SET locale = 'no'
WHERE locale = 'nb';

UPDATE stats
SET locale = 'no'
WHERE locale = 'nb';

UPDATE subscriptions
SET locale = 'no'
WHERE locale = 'nb';

UPDATE terms
SET locale = 'no'
WHERE locale = 'nb';

UPDATE translations
SET locale = 'no'
WHERE locale = 'nb';
