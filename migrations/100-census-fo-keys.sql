-- Migrate census answers and writins from numeric keys to named keys for locale='fo'.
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
                WHEN '6'  THEN 'pronouns'
                WHEN '7'  THEN 'gramGender'
                WHEN '8'  THEN 'sibling'
                WHEN '9'  THEN 'parent'
                WHEN '10' THEN 'grandparent'
                WHEN '11' THEN 'obstacles'
                WHEN '12' THEN 'reasons'
                WHEN '13' THEN 'namesGender'
                WHEN '14' THEN 'names'
                WHEN '15' THEN 'english'
                WHEN '16' THEN 'labelsGender'
                WHEN '17' THEN 'transitionAnswered'
                WHEN '18' THEN 'transitionSocial'
                WHEN '19' THEN 'transitionName'
                WHEN '20' THEN 'transitionMarker'
                WHEN '21' THEN 'transitionPhysical'
                WHEN '22' THEN 'transitionHormonal'
                WHEN '23' THEN 'transitionSurgical'
                WHEN '24' THEN 'comments'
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
                WHEN '6'  THEN 'pronouns'
                WHEN '7'  THEN 'gramGender'
                WHEN '8'  THEN 'sibling'
                WHEN '9'  THEN 'parent'
                WHEN '10' THEN 'grandparent'
                WHEN '11' THEN 'obstacles'
                WHEN '12' THEN 'reasons'
                WHEN '13' THEN 'namesGender'
                WHEN '14' THEN 'names'
                WHEN '15' THEN 'english'
                WHEN '16' THEN 'labelsGender'
                WHEN '17' THEN 'transitionAnswered'
                WHEN '18' THEN 'transitionSocial'
                WHEN '19' THEN 'transitionName'
                WHEN '20' THEN 'transitionMarker'
                WHEN '21' THEN 'transitionPhysical'
                WHEN '22' THEN 'transitionHormonal'
                WHEN '23' THEN 'transitionSurgical'
                WHEN '24' THEN 'comments'
                ELSE key
            END,
            value
        )
        FROM json_each(census.writins)
    )
WHERE locale = 'fo';
