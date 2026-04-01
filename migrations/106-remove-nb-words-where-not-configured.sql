update nouns
set words =  json_remove(words, '$.nb')
where locale != 'eo' and json(words)->'nb' is not null;
