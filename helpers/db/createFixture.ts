import SQL from 'sql-template-strings';
import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

export const createFixture = async (databaseFile: string) => {
    const db = await sqlite.open({
        filename: databaseFile,
        driver: sqlite3.Database,
    });

    console.log('truncating tables containing sensitive data…');
    await db.exec(SQL`DELETE FROM authenticators`);
    await db.exec(SQL`DELETE FROM ban_proposals`);
    await db.exec(SQL`DELETE FROM bans`);
    await db.exec(SQL`DELETE FROM census`);
    await db.exec(SQL`DELETE FROM census_deduplication`);
    await db.exec(SQL`DELETE FROM emails`);
    await db.exec(SQL`DELETE FROM links`);
    await db.exec(SQL`DELETE FROM social_lookup`);
    await db.exec(SQL`DELETE FROM subscription_messages`);
    await db.exec(SQL`DELETE FROM subscriptions`);
    await db.exec(SQL`DELETE FROM user_messages`);

    console.log('removing unapproved and soft-deleted entries…');
    await db.exec(SQL`DELETE FROM inclusive WHERE approved = 0 OR deleted = 1`);
    await db.exec(SQL`DELETE FROM names WHERE approved = 0 OR deleted = 1`);
    await db.exec(SQL`DELETE FROM nouns WHERE approved = 0 OR deleted = 1`);
    await db.exec(SQL`DELETE FROM sources WHERE approved = 0 OR deleted = 1`);
    await db.exec(SQL`DELETE FROM terms WHERE approved = 0 OR deleted = 1`);

    console.log('replacing user information…');
    await db.exec(SQL`DELETE FROM users WHERE bannedReason IS NOT NULL`);
    await db.exec(SQL`UPDATE users SET loginAttempts = NULL`);
    await db.exec(SQL`UPDATE users SET username = lower(substr(id, 0, 16)), usernameNorm = username, email = username || '@example.org'
             WHERE roles = '' AND username != 'example'`);
    await db.exec(SQL`UPDATE users SET email = usernameNorm || '@pronouns.page'
             WHERE roles != '' AND username != 'example'`);
    await db.exec(SQL`UPDATE users SET avatarSource = NULL WHERE avatarSource NOT LIKE 'https://' OR roles = ''`);

    console.log('vacuum…');
    await db.exec(SQL`VACUUM`);
};
