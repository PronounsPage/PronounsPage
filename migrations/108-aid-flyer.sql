-- Up

CREATE TABLE aid_flyer (
    id TEXT NOT NULL PRIMARY KEY,
    locale TEXT NOT NULL,
    userId TEXT NOT NULL REFERENCES users ON DELETE CASCADE,
    category TEXT NOT NULL,
    title TEXT NOT NULL,
    content TEXT NOT NULL,
    link TEXT NOT NULL,
    expiresAt INTEGER NOT NULL,
    approved INTEGER NOT NULL DEFAULT 0,
    deleted INTEGER NOT NULL DEFAULT 0
);

CREATE INDEX "aid_flyer_userId" ON "aid_flyer" ("userId");

CREATE TABLE aid_flyer_reaction (
    id TEXT NOT NULL PRIMARY KEY,
    flyerId TEXT NOT NULL REFERENCES aid_flyer ON DELETE CASCADE,
    userId TEXT NOT NULL REFERENCES users ON DELETE CASCADE,
    type TEXT NOT NULL,
    comment TEXT
);

CREATE INDEX "aid_flyer_reaction_flyerId" ON "aid_flyer_reaction" ("flyerId");
CREATE INDEX "aid_flyer_reaction_userId" ON "aid_flyer_reaction" ("userId");

-- Down
