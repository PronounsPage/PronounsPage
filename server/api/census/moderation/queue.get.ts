import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event: H3Event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!isGranted(PermissionAreas.Census)) {
        throw createError({
            statusCode: 401,
            data: 'Unauthorized',
        });
    }

    const config = await loadConfig(getLocale(event));

    const queue = await db.all(SQL`
            SELECT id, answers, writins FROM census
            WHERE locale = ${config.locale}
              AND edition = ${config.census.latestEdition}
              AND troll IS NULL
            ORDER BY RANDOM()
        `);

    return {
        count: queue.length,
        next: queue.length ? queue[0] : null,
    };
});
