-- Up

update profiles
set names = (select json_group_array(case
                                         when json_type(names.value, '$.pronunciation') is 'text'
                                             then json_set(names.value, '$.voice',
                                                           case
                                                               when locale in ('en', 'eo', 'fo', 'hu', 'tok', 'ua', 'vi')
                                                                   then 'gb'
                                                               when locale = 'et' then 'fi'
                                                               when locale = 'lad' then 'es'
                                                               when locale = 'nn' then 'nb'
                                                               when locale = 'sv' then 'se'
                                                               when locale = 'zh' then 'cn'
                                                               else locale end)
                                         else json(names.value) end)
             from json_each(profiles.names) as names)
where 1 = 1;

-- Down
