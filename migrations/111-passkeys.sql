--- UP
CREATE TABLE IF NOT EXISTS credentials (
    userId INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE ON UPDATE CASCADE,
    id TEXT UNIQUE NOT NULL,
    publicKey TEXT NOT NULL,
    counter INTEGER NOT NULL,
    backedUp INTEGER NOT NULL,
    transports TEXT NOT NULL,
    PRIMARY KEY ("userId", "id")
);

--- DOWN
DROP TABLE IF EXISTS credentials;