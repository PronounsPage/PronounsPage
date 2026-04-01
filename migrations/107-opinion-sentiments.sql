-- add sentiments according to old heuristic
update profiles
set opinions = (
    select json_group_object(
        key,
        case
            when json(value) ->> 'colour' = 'grey' or
                json(value) ->> 'style' = 'small' or
                json(value) ->> 'style' = 'spoiler' or
                json(value) ->> 'icon' = 'ban' or
                json(value) ->> 'icon' = 'slash' or
                json(value) ->> 'icon' like '%-slash'
            then json_set(value, '$.sentiment', -1)
            else value
        end
    )
    from json_each(opinions)
)
where opinions != '{}';
