import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import { getLocale } from '~~/server/data.ts';

export default defineEventHandler(async (event: H3Event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!isGranted([PermissionAreas.Users, PermissionAreas.Community])) {
        return createError({
            statusCode: 401,
            message: 'Unauthorised',
        });
    }

    const locale = getLocale(event);

    const stats: Record<string, number> = {};

    const downloads = await db.all<{ filename: string; c: number }>(SQL`
            SELECT filename, count(*) as c FROM downloads WHERE locale = ${locale} GROUP BY filename;
        `);
    for (const { filename, c } of downloads) {
        stats[filename] = c;
    }

    return stats;
});
