import SQL from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';

export default defineEventHandler(async (event) => {
    const { user, rawUser } = await useAuthentication(event);
    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const query = getQuery(event);
    if (!query.email) {
        throw createError({
            statusCode: 400,
            statusText: 'Bad request',
        });
    }

    await db.get(
        SQL`DELETE FROM subscriptions WHERE email = ${query.email} AND type = ${query.type}`,
    );

    await auditLog(auditDb, { user, rawUser }, 'subscription/unsubscribed', {
        type: query.type,
        email: query.email,
    });

    return 'Unsubscribed';
});
