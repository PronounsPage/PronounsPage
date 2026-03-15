import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const db = useDatabase(event);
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

    await auditLog(event, 'subscription/unsubscribed', {
        type: query.type,
        email: query.email,
    });

    return 'Unsubscribed';
});
