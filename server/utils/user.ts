/* eslint-disable camelcase */
import type { H3Event } from 'h3';
import { SQL } from 'sql-template-strings';

import { getLocale } from '#server/data';
import { issueAuthentication } from '#server/express/user';
import type { UserRow } from '#server/express/user';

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
