import * as Sentry from '@sentry/node';
import SQL from 'sql-template-strings';
import { ulid } from 'ulid';

import type { Database } from './db.ts';
import type { UserRow } from './express/user.ts';

interface Payload {
    userId?: string;
    [key: string]: unknown;
}

export default async (
    req: { db: Database; user?: Pick<UserRow, 'id' | 'username'> | null; rawUser?: Pick<UserRow, 'id' | 'username'> | undefined },
    event: string,
    payload: Payload | null = null,
): Promise<void> => {
    try {
        const user = req.user || req.rawUser || { id: null, username: null };
        await req.db.get(SQL`INSERT INTO audit_log (id, userId, aboutUserId, username, event, payload) VALUES (
            ${ulid()}, ${user.id}, ${payload?.userId || null}, ${user.username}, ${event}, ${payload ? JSON.stringify(payload) : null}
        )`);
    } catch (error) {
        Sentry.captureException(error);
    }
};
