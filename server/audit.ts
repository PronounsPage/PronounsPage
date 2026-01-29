import zlib from 'node:zlib';
import { promisify } from 'util';

import * as Sentry from '@sentry/node';
import type { Request } from 'express';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import type { Database } from './db';
import type { UserRow } from './express/user.ts';

import type { AuditLogEntry } from '#shared/classes.ts';

interface Payload {
    userId?: string;
    [key: string]: unknown;
}

const gzip = promisify(zlib.gzip);
const gunzip = promisify(zlib.gunzip);

export const auditLog = async (
    req: {
        auditDb: Database;
        user?: Pick<UserRow, 'id' | 'username'> | null;
        rawUser?: Pick<UserRow, 'id' | 'username'> | undefined;
    },
    event: string,
    payload: Payload | null = null,
): Promise<void> => {
    try {
        const compressedPayload = payload
            ? await gzip(Buffer.from(JSON.stringify(payload)) as Uint8Array)
            : null;

        const user = req.user || req.rawUser || { id: null, username: null };
        await req.auditDb.get(SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES (
            ${ulid()}, ${user.id}, ${payload?.userId || null}, ${user.username}, ${event}, ${compressedPayload}
        )`);
    } catch (error) {
        Sentry.captureException(error);
    }
};

export const fetchAuditLog = async (req: Request, username: string, userId: string, aboutUserId: string) => {
    const entries = await req.auditDb.all<AuditLogEntry>(SQL`
        SELECT * FROM audit_log
        WHERE username = ${username} OR userId = ${userId} OR aboutUserId = ${aboutUserId}
        ORDER BY id DESC
    `);

    return await Promise.all(entries.map(async (entry) => {
        const payload = entry.payload ? JSON.parse((await gunzip(entry.payload)).toString()) : null;
        return { ...entry, payload };
    }));
};
