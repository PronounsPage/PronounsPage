import { SQL } from 'sql-template-strings';

import { auditLog } from '#server/audit.ts';

export default defineEventHandler(async (event) => {
    const { isGranted, user: authenticatedUser, rawUser } = await useAuthentication(event);
    if (!isGranted()) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const auditDb = useAuditDatabase(event);
    const body = await readBody(event);

    const frequency = parseInt(body.frequency, 10);

    if (![0, 1, 7].includes(frequency)) {
        throw createError({
            status: 400,
            statusText: 'Bad request',
        });
    }

    await db.get(SQL`UPDATE users SET adminNotifications = ${frequency} WHERE id = ${authenticatedUser!.id}`);

    await auditLog(
        auditDb,
        { user: authenticatedUser, rawUser },
        'team/changed_notification_frequency',
        { frequency },
    );

    return await loadCurrentUser(event);
});
