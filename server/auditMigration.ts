// pnpm run-file server/auditMigration.ts

import { promisify } from 'util';
import zlib from 'node:zlib';

import SQL from 'sql-template-strings';
import * as sqlite from 'sqlite';
import sqlite3 from 'sqlite3';

import dbConnection from './db.ts';

import { rootDir } from '~/server/paths.ts';

const gzip = promisify(zlib.gzip);

const connectAudit = async (): Promise<sqlite.Database> => {
    const connection = await sqlite.open({
        filename: `${rootDir}/audit.sqlite`,
        driver: sqlite3.Database,
    });

    await connection.exec(`
        CREATE TABLE IF NOT EXISTS audit_log
        (
            id          TEXT NOT NULL PRIMARY KEY,
            userId      TEXT,
            username    TEXT,
            aboutUserId TEXT NULL,
            event       TEXT NOT NULL,
            payload     BLOB NULL
        );
        CREATE INDEX IF NOT EXISTS "audit_log_userId" ON "audit_log" ("userId");
        CREATE INDEX IF NOT EXISTS "audit_log_username" ON "audit_log" ("username");
        CREATE INDEX IF NOT EXISTS "audit_log_aboutUserId" ON "audit_log" ("aboutUserId");
    `);

    return connection;
};

async function migrate(): Promise<void> {
    const oldDb = await dbConnection();
    const auditDb = await connectAudit();

    const { count } = await oldDb.get(SQL`SELECT COUNT(*) as count FROM audit_log`);
    let processed = 0;

    const startedAt = new Date();

    while (true) {
        const entries = await oldDb.all(SQL`
            SELECT *
            FROM audit_log
            ORDER BY id DESC
            LIMIT 10000
        `);

        const progress = Math.round(processed / count * 1000) / 1000;
        const elapsedMinutes = Math.round((new Date().getTime() - startedAt.getTime()) / 1000 / 60 * 100) / 100;
        console.log(`[Done: ${processed}/${count} (${100 * progress}%)] [Elapsed: ${elapsedMinutes} min] Processing ${entries.length} entries…`);

        if (entries.length === 0) {
            break;
        }

        for (const entry of entries) {
            const compressedPayload = entry.payload
                ? await gzip(Buffer.from(entry.payload) as Uint8Array)
                : null;

            try {
                await auditDb.get(SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES (
                    ${entry.id}, ${entry.userId}, ${entry.aboutUserId}, ${entry.username}, ${entry.event}, ${compressedPayload}
                )`);
            } catch (error) {
                // likely unique constraint issue, because we can't be atomic across databases. report and ignore.
                console.error(error);
            }

            await oldDb.get(SQL`DELETE FROM audit_log WHERE id = ${entry.id}`);
        }

        processed += entries.length;
    }

    await oldDb.get(SQL`VACUUM`);

    await oldDb.close();
    await auditDb.close();
}

await migrate();
