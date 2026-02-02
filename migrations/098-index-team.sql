-- Up

UPDATE profiles SET teamName = NULL WHERE teamName == '';
CREATE INDEX profiles_teamName_notnull ON profiles(teamName) WHERE teamName IS NOT NULL;

-- Down
