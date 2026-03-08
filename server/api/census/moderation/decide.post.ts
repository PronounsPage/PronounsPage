import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';

export default defineEventHandler(async (event: H3Event) => {
    const { user, rawUser, isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const body = await readBody(event);

    if (!isGranted(PermissionAreas.Census)) {
        throw createError({
            statusCode: 401,
            data: 'Unauthorized',
        });
    }

    await db.get(SQL`
            UPDATE census SET troll = ${parseInt(body.decision)} WHERE id = ${body.id} 
        `);

    await auditLog(
        auditDb,
        { user, rawUser },
        'census/moderated_answer',
        {
            id: body.id,
            decision: body.decision,
        },
    );

    return 'ok';
});
