-- Migrate census answers and writins from numeric keys to named keys for locale='pl', edition='2021'.
-- The questions array was converted to a key-value dict; this updates existing submissions.

UPDATE census
SET
    answers = (
        SELECT json_group_object(
            CASE key
                WHEN '0'  THEN 'genderIdentity'
                WHEN '1'  THEN 'birthYear'
                WHEN '2'  THEN 'location'
                WHEN '3'  THEN 'nativeSpeaker'
                WHEN '4'  THEN 'pronounGroups'
                WHEN '5'  THEN 'obstacles'
                WHEN '6'  THEN 'pronouns'
                WHEN '7'  THEN 'nouns'
                WHEN '8'  THEN 'honorifics'
                WHEN '9'  THEN 'english'
                WHEN '10' THEN 'labelsGender'
                WHEN '11' THEN 'comments'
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
                WHEN '1'  THEN 'birthYear'
                WHEN '2'  THEN 'location'
                WHEN '3'  THEN 'nativeSpeaker'
                WHEN '4'  THEN 'pronounGroups'
                WHEN '5'  THEN 'obstacles'
                WHEN '6'  THEN 'pronouns'
                WHEN '7'  THEN 'nouns'
                WHEN '8'  THEN 'honorifics'
                WHEN '9'  THEN 'english'
                WHEN '10' THEN 'labelsGender'
                WHEN '11' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.writins)
    )
WHERE locale = 'pl' AND edition = '2021';
