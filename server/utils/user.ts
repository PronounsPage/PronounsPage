/* eslint-disable camelcase */
import type { H3Event } from 'h3';
import { SQL } from 'sql-template-strings';

import { getLocale } from '#server/data';
import type { Database } from '#server/db.ts';
import { issueAuthentication } from '#server/express/user';
import type { UserRow } from '#server/express/user';
import type { User } from '#shared/user.ts';

export const normaliseUsername = (s: string): string => s.trim().toLowerCase();

export const fetchUserByUsername = async (db: Database, username: string) => {
    return await db.get<Pick<UserRow, 'id' | 'email'>>(
        SQL`SELECT id, email FROM users WHERE usernameNorm = ${normaliseUsername(username)}`,
    );
};

export const loadCurrentUser = async (event: H3Event) => {
    const db = useDatabase(event);
    const { user } = await useAuthentication(event);
    const { no_cookie } = getQuery(event);
    if (!user) {
        if (no_cookie === undefined) {
            deleteCookie(event, 'token');
        }
        return null;
    }

    type UserRowOptionalTimesheets = (Omit<UserRow, 'timesheets'> & Partial<Pick<UserRow, 'timesheets'>>);
    const dbUser: UserRowOptionalTimesheets | undefined = await db.get<UserRow>(SQL`
        SELECT * FROM users WHERE id = ${user!.id}
    `);

    if (!dbUser) {
        deleteCookie(event, 'token');
        return null;
    }

    delete dbUser.timesheets;

    const locale = getLocale(event);

    const token = await issueAuthentication(db, locale, dbUser, false);

    if (no_cookie === undefined) {
        setCookie(event, 'token', token, {
            httpOnly: true,
            secure: true,
            sameSite: 'lax',
            maxAge: 60 * 60 * 24 * 365, // 1 year
        });
    }

    return { ...user, token };
};

export const isAllowedToPost = async (db: Database, user: User | null): Promise<boolean> => {
    if (!user) {
        return false;
    }
    const dbUser = await db.get<Pick<User, 'bannedReason'>>(SQL`SELECT bannedReason FROM users WHERE id = ${user.id}`);
    return !!dbUser && !dbUser.bannedReason;
};
