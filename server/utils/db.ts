import zlib from 'node:zlib';
import { promisify } from 'util';

import * as Sentry from '@sentry/node';
import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

export interface Payload {
    userId?: string;
    [key: string]: unknown;
}

const gzip = promisify(zlib.gzip);

export const useDatabase = (event: H3Event) => event.context.db;

export const auditLog = async (
    event: H3Event,
    auditEvent: string,
    payload?: Payload,
) => {
    const { user, rawUser } = await useAuthentication(event);
    try {
        const compressedPayload = payload
            ? await gzip(Buffer.from(JSON.stringify(payload)) as Uint8Array)
            : null;

        const resolvedUser = user || rawUser || { id: null, username: null };
        await event.context.auditDb.get(
            SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload)
                VALUES (
                    ${ulid()},
                    ${resolvedUser.id},
                    ${payload?.userId || null},
                    ${resolvedUser.username},
                    ${auditEvent},
                    ${compressedPayload}
                )`,
        );
    } catch (error) {
        Sentry.captureException(error);
    }
};
