update nouns
set classInstance = json_set(classInstance, '$.stems', (
    select json_group_object(stems.key, case stems.key when 'partizip' then stems.value || 'end' else stems.value end)
    from json_each(json(classInstance) -> 'stems') as stems
    where stems.value != ''))
where locale = 'de'
  and json(classInstance) -> 'stems' is not null
