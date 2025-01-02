// pnpm run-file server/auditMigration.ts

import zlib from 'node:zlib';
import { promisify } from 'util';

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
            ORDER BY id ASC
            LIMIT 1000
        `);

        const progress = Math.round(processed / count * 1000) / 1000;
        const elapsedMinutes = Math.round((new Date().getTime() - startedAt.getTime()) / 1000 / 60 * 100) / 100;
        console.log(`[Done: ${processed}/${count} (${100 * progress}%)] [Elapsed: ${elapsedMinutes} min] Processing ${entries.length} entries…`);

        if (entries.length === 0) {
            break;
        }

        const compressedPayloads = await Promise.all(
            entries.map((entry) =>
                entry.payload
                    ? gzip(Buffer.from(entry.payload) as Uint8Array)
                    : Promise.resolve(null)
            )
        );

        const placeholders = entries.map(() => '(?, ?, ?, ?, ?, ?)').join(', ');
        const values = entries.flatMap((entry, index) => [
            entry.id,
            entry.userId,
            entry.aboutUserId,
            entry.username,
            entry.event,
            compressedPayloads[index],
        ]);

        await auditDb.run(
            `INSERT OR IGNORE INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES ${placeholders}`,
            values
        );

        const idsToDelete = entries.map((entry) => entry.id).join('","');
        await oldDb.run(`DELETE FROM audit_log WHERE id IN ("${idsToDelete}")`);

        processed += entries.length;
    }

    await oldDb.get(SQL`VACUUM`);

    await oldDb.close();
    await auditDb.close();
}

await migrate();
