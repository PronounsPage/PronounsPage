import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import { getLocale } from '~~/server/data.ts';

export default defineEventHandler(async (event: H3Event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!isGranted([PermissionAreas.Users, PermissionAreas.Community])) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    const locale = getLocale(event);

    const downloads = await db.all<{ filename: string; c: number }>(SQL`
            SELECT filename, count(*) as c FROM downloads WHERE locale = ${locale} GROUP BY filename;
        `);

    return Object.fromEntries(downloads.map(({ filename, c }) => [filename, c]));
});
