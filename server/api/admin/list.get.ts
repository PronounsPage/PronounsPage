import SQL from 'sql-template-strings';

import { now } from '#shared/helpers.ts';
import type { Admin } from '#shared/user.ts';
import locales from '~~/locale/locales.ts';
import type { LocaleCode } from '~~/locale/locales.ts';
import avatar from '~~/server/avatar.ts';
import { getLocale } from '~~/server/data.ts';
import type { Database } from '~~/server/db.ts';
import type { ProfileRow } from '~~/server/express/profile.ts';
import type { AuthenticatorRow, UserRow } from '~~/server/express/user.ts';

type AdminInfoRow = Pick<UserRow, 'username' | 'id' | 'email' | 'avatarSource'>
    & Pick<ProfileRow, 'teamName' | 'locale' | 'credentials' | 'credentialsLevel' | 'credentialsName'>
    & Pick<AuthenticatorRow, 'payload'>;

const getAdminList = defineCachedFunction(async (db: Database, locale: string) => {
    const admins = await db.all<AdminInfoRow>(SQL`
        SELECT u.username,
               u.id,
               u.email,
               u.avatarSource,
               p.teamName,
               p.locale,
               p.credentials,
               p.credentialsLevel,
               p.credentialsName,
               null AS payload
        FROM users u
            INNER JOIN profiles p ON p.teamName IS NOT NULL AND p.userId = u.id
        GROUP BY u.username, p.locale
        ORDER BY RANDOM();
    `);

    const avatarRequests: Record<string, string[]> = {};
    const adminsLookup: Record<string, number[]> = {};

    for (let i = 0; i < admins.length; i++) {
        const row = admins[i];
        if (!Object.hasOwn(adminsLookup, row.id)) {
            adminsLookup[row.id] = [];
        }
        adminsLookup[row.id].push(i);

        if (!row.avatarSource || row.avatarSource.startsWith('https://')) {
            continue;
        }

        if (!Object.hasOwn(avatarRequests, row.avatarSource)) {
            avatarRequests[row.avatarSource] = [];
        }
        avatarRequests[row.avatarSource].push(row.id);
    }

    for (const [source, userIds] of Object.entries(avatarRequests)) {
        const query = SQL`
            SELECT userId, payload
            FROM authenticators
            WHERE type = ${source} AND userId IN (SELECT value FROM json_each(${JSON.stringify(userIds)}))
              AND (validUntil IS NULL OR validUntil > ${now()})
        `;
        for (const { userId, payload } of await db.all<{ userId: string; payload: string }>(query)) {
            for (const index of adminsLookup[userId]) {
                admins[index].payload = payload;
            }
        }
    }

    const adminsGrouped: Record<LocaleCode | '', Admin[]> = Object.fromEntries(
        [
            [locale, []],
            ...locales.filter(({ code, published }) => code !== locale && published).map(({ code }) => [code, []]),
            ['', []],
        ],
    );

    for (const adminRow of admins) {
        const admin: Admin = {
            username: adminRow.username,
            teamName: adminRow.teamName!,
            locale: adminRow.locale,
            avatar: await avatar(db, adminRow),
            credentials: adminRow.credentials?.split('|') ?? null,
            credentialsLevel: adminRow.credentialsLevel,
            credentialsName: adminRow.credentialsName,
        };

        if (adminsGrouped[admin.locale] !== undefined) {
            adminsGrouped[admin.locale].push(admin);
        } else {
            adminsGrouped[''].push(admin);
        }
    }

    return adminsGrouped;
}, {
    name: 'admin-list',
    getKey: (db, locale) => locale,
    maxAge: 60 * 60,
});

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    const db = useDatabase(event);
    return await getAdminList(db, locale);
});
