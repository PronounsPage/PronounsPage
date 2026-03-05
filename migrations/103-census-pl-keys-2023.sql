-- Migrate census answers and writins from numeric keys to named keys for locale='pl', edition='2023'.
-- The questions array was converted to a key-value dict; this updates existing submissions.

UPDATE census
SET
    answers = (
        SELECT json_group_object(
            CASE key
                WHEN '0'  THEN 'genderIdentity'
                WHEN '1'  THEN 'agab'
                WHEN '2'  THEN 'legalGender'
                WHEN '3'  THEN 'birthYear'
                WHEN '4'  THEN 'location'
                WHEN '5'  THEN 'nativeSpeaker'
                WHEN '6'  THEN 'neuter'
                WHEN '7'  THEN 'pronounGroups'
                WHEN '8'  THEN 'pluralNouns'
                WHEN '9'  THEN 'pluralNonGendered'
                WHEN '10' THEN 'pronouns'
                WHEN '11' THEN 'nouns'
                WHEN '12' THEN 'honorifics'
                WHEN '13' THEN 'obstacles'
                WHEN '14' THEN 'groups'
                WHEN '15' THEN 'reasons'
                WHEN '16' THEN 'names'
                WHEN '17' THEN 'english'
                WHEN '18' THEN 'labelsGender'
                WHEN '19' THEN 'labelsSexuality'
                WHEN '20' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.answers)
    ),
    writins = (
        SELECT json_group_object(
            CASE key
                WHEN '0'  THEN 'genderIdentity'
                WHEN '1'  THEN 'agab'
                WHEN '2'  THEN 'legalGender'
                WHEN '3'  THEN 'birthYear'
                WHEN '4'  THEN 'location'
                WHEN '5'  THEN 'nativeSpeaker'
                WHEN '6'  THEN 'neuter'
                WHEN '7'  THEN 'pronounGroups'
                WHEN '8'  THEN 'pluralNouns'
                WHEN '9'  THEN 'pluralNonGendered'
                WHEN '10' THEN 'pronouns'
                WHEN '11' THEN 'nouns'
                WHEN '12' THEN 'honorifics'
                WHEN '13' THEN 'obstacles'
                WHEN '14' THEN 'groups'
                WHEN '15' THEN 'reasons'
                WHEN '16' THEN 'names'
                WHEN '17' THEN 'english'
                WHEN '18' THEN 'labelsGender'
                WHEN '19' THEN 'labelsSexuality'
                WHEN '20' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.writins)
    )
WHERE locale = 'pl' AND edition = '2023';
