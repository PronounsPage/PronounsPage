import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const id = getRouterParam(event, 'id', { decode: true });

    if (!isGranted([PermissionAreas.Superuser, PermissionAreas.Community])) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await db.get('PRAGMA foreign_keys = ON');
    await db.get(SQL`DELETE FROM users WHERE id = ${id}`);

    await auditLog(event, 'auth/removed_account_by_request', { userId: id });

    return true;
});
