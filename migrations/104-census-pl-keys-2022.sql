-- Migrate census answers and writins from numeric keys to named keys for locale='pl', edition='2022'.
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
                WHEN '6'  THEN 'pronounGroups'
                WHEN '7'  THEN 'pronouns'
                WHEN '8'  THEN 'nouns'
                WHEN '9'  THEN 'honorifics'
                WHEN '10' THEN 'obstacles'
                WHEN '11' THEN 'groups'
                WHEN '12' THEN 'reasons'
                WHEN '13' THEN 'english'
                WHEN '14' THEN 'labelsGender'
                WHEN '15' THEN 'comments'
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
                WHEN '6'  THEN 'pronounGroups'
                WHEN '7'  THEN 'pronouns'
                WHEN '8'  THEN 'nouns'
                WHEN '9'  THEN 'honorifics'
                WHEN '10' THEN 'obstacles'
                WHEN '11' THEN 'groups'
                WHEN '12' THEN 'reasons'
                WHEN '13' THEN 'english'
                WHEN '14' THEN 'labelsGender'
                WHEN '15' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.writins)
    )
WHERE locale = 'pl' AND edition = '2022';
