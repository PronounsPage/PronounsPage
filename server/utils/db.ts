import zlib from 'node:zlib';
import { promisify } from 'util';

import * as Sentry from '@sentry/node';
import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import type { Database } from '#server/db.ts';

export interface Payload {
    userId?: string;
    [key: string]: unknown;
}

const gzip = promisify(zlib.gzip);

export const useAuditDatabase = (event: H3Event): Database => {
    return event.context.auditDb;
};

export const useDatabase = (event: H3Event): Database => {
    return event.context.db;
};

export const auditLog = async (
    event: H3Event,
    auditEvent: string,
    payload?: Record<string, unknown>,
) => {
    const auditDb = useAuditDatabase(event);
    const { user: authenticatedUser, rawUser } = await useAuthentication(event);
    try {
        const compressedPayload = payload
            ? await gzip(Buffer.from(JSON.stringify(payload)) as Uint8Array)
            : null;

        const user = authenticatedUser || rawUser || { id: null, username: null };
        await auditDb.get(SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES (
                ${ulid()}, ${user.id}, ${payload?.userId || null}, ${user.username}, ${auditEvent}, ${compressedPayload}
            )`);
    } catch (error) {
        Sentry.captureException(error);
    }
};
