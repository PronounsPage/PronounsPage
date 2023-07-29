-- Up

CREATE TABLE audit_logs_new
(
    -- NOTE(tecc): IDs of log records don't have to be fancy, so they're AUTOINCREMENT
    -- SQLite discourages against this, but I don't think there's a better alternative
    -- Using AUTOINCREMENT guarantees that no two logs will ever have the same ID, even if the previous rows are deleted
    id         INTEGER PRIMARY KEY AUTOINCREMENT NOT NULL,
    userId     TEXT                              NOT NULL,
    username   TEXT                              NOT NULL,
    email      TEXT                              NOT NULL,

    loggedAt   INTEGER                           NOT NULL,
    locale     TEXT                              NOT NULL,
    actionType TEXT                              NOT NULL,
    actionData TEXT                              NOT NULL
);

CREATE INDEX "audit_logs_new_userId" ON audit_logs_new (userId);
CREATE INDEX "audit_logs_new_username" ON audit_logs_new (username);
-- CREATE INDEX "audit_logs_new_loggedAt" ON audit_logs_new(loggedAt); -- NOTE(tecc): No index for the loggedAt value - it has to be manually compared either way
CREATE INDEX "audit_logs_new_actionType" ON audit_logs_new (actionType);


-- NOTE(tecc): In case we want to be able to "search" for logs based on different properties
--             For example, what if we want to search based on which users are involved, and not just who the records are logged for?
-- CREATE TABLE audit_log_connections
-- (
--     log_id INTEGER NOT NULL,
--     type   TEXT    NOT NULL,
--     ident  TEXT    NOT NULL,
--
--     FOREIGN KEY (log_id) REFERENCES audit_logs (id),
-- );

-- Down

DROP TABLE audit_logs_new; -- Associated indices are also deleted