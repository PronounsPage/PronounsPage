import type { H3Event } from 'h3';
import SQL from 'sql-template-strings';

export default defineEventHandler(async (event: H3Event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const body = await readBody(event);

    checkPermission(isGranted, PermissionAreas.Census);

    await db.get(SQL`
            UPDATE census SET troll = ${parseInt(body.decision)} WHERE id = ${body.id} 
        `);

    await auditLog(
        event,
        'census/moderated_answer',
        {
            id: body.id,
            decision: body.decision,
        },
    );

    return 'ok';
});
