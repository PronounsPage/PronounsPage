import SQL from 'sql-template-strings';

import { auditLog } from '~/server/audit.ts';
import { getLocale } from '~/server/data.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted('names')) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE names
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCache('names', getLocale(event));

    await auditLog({ user }, 'names/hidden', { id });
});
