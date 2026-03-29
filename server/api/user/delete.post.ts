import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { user } = await useAuthentication(event);
    const db = useDatabase(event);

    if (!user) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await db.get('PRAGMA foreign_keys = ON');
    await db.get(SQL`DELETE FROM users WHERE id = ${user.id}`);

    await auditLog(event, 'auth/removed_own_account');

    return true;
});
