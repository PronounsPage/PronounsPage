import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const id = getRouterParam(event, 'id');
    await db.get(SQL`
        UPDATE reports
        SET isHandled = 1
        WHERE id = ${id}
    `);

    await auditLog(event.context.auditDb, { user }, 'mod/handled_report', { id });

    return true;
});
