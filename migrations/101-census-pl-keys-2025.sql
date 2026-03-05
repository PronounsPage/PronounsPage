-- Migrate census answers and writins from numeric keys to named keys for locale='pl', edition='2025'.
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
                WHEN '16' THEN 'namesGender'
                WHEN '17' THEN 'names'
                WHEN '18' THEN 'namesDeclension'
                WHEN '19' THEN 'english'
                WHEN '20' THEN 'labelsGender'
                WHEN '21' THEN 'labelsAttractionSplit'
                WHEN '22' THEN 'labelsSexuality'
                WHEN '23' THEN 'labelsRomantic'
                WHEN '24' THEN 'transitionAnswered'
                WHEN '25' THEN 'transitionSocial'
                WHEN '26' THEN 'transitionName'
                WHEN '27' THEN 'transitionMarker'
                WHEN '28' THEN 'transitionPhysical'
                WHEN '29' THEN 'transitionHormonal'
                WHEN '30' THEN 'transitionSurgical'
                WHEN '31' THEN 'comments'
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
                WHEN '16' THEN 'namesGender'
                WHEN '17' THEN 'names'
                WHEN '18' THEN 'namesDeclension'
                WHEN '19' THEN 'english'
                WHEN '20' THEN 'labelsGender'
                WHEN '21' THEN 'labelsAttractionSplit'
                WHEN '22' THEN 'labelsSexuality'
                WHEN '23' THEN 'labelsRomantic'
                WHEN '24' THEN 'transitionAnswered'
                WHEN '25' THEN 'transitionSocial'
                WHEN '26' THEN 'transitionName'
                WHEN '27' THEN 'transitionMarker'
                WHEN '28' THEN 'transitionPhysical'
                WHEN '29' THEN 'transitionHormonal'
                WHEN '30' THEN 'transitionSurgical'
                WHEN '31' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.writins)
    )
WHERE locale = 'pl' AND edition = '2025';
