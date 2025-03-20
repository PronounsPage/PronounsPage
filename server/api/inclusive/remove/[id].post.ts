import SQL from 'sql-template-strings';

import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('inclusive')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE inclusive
        SET deleted=1
        WHERE id = ${id}
    `);

    await invalidateCacheKind('inclusive', getLocale(event));

    await auditLog({ user }, 'inclusive/removed', { id });
});
