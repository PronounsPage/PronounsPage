import { SQL } from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';
import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user, rawUser } = await useAuthentication(event);
    if (!isGranted([PermissionAreas.Panel, PermissionAreas.External])) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);

    const body = await readBody(event);

    await db.get(SQL`
            UPDATE users
            SET timesheets = ${JSON.stringify(body.timesheets)}
            WHERE id = ${user!.id}
        `);

    await auditLog(
        auditDb,
        { user, rawUser },
        'team/updated_timesheets',
        {
            timesheets: body.timesheets,
        },
    );

    return 'OK';
});
