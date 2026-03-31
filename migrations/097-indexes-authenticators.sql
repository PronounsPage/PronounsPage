-- Up

create index authenticators_userId_type_index on authenticators (userId, type);

-- Down
