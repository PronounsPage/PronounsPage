import zlib from 'node:zlib';
import { promisify } from 'util';

import * as Sentry from '@sentry/node';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import type { Database } from '#server/db';
import type { UserRow } from '#server/utils/user.ts';

export interface Payload {
    userId?: string;
    [key: string]: unknown;
}

const gzip = promisify(zlib.gzip);

export const auditLog = async (
    auditDb: Database,
    req: {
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
        await auditDb.get(SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES (
            ${ulid()}, ${user.id}, ${payload?.userId || null}, ${user.username}, ${event}, ${compressedPayload}
        )`);
    } catch (error) {
        Sentry.captureException(error);
    }
};
