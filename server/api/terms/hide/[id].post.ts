import SQL from 'sql-template-strings';

import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('terms')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE terms
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCacheKind('terms', getLocale(event));

    await auditLog({ user }, 'terms/hidden', { id });
});
