import { SQL } from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted, user } = await useAuthentication(event);
    if (!isGranted()) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const body = await readBody(event);

    const frequency = parseInt(body.frequency, 10);

    if (![0, 1, 7].includes(frequency)) {
        throw createError({
            status: 400,
            statusText: 'Bad request',
        });
    }

    await db.get(SQL`UPDATE users SET adminNotifications = ${frequency} WHERE id = ${user!.id}`);

    await auditLog(
        event,
        'team/changed_notification_frequency',
        { frequency },
    );

    return await loadCurrentUser(event);
});
