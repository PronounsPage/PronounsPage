import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    const db = useDatabase(event);
    const id = getRouterParam(event, 'id', { decode: true });
    const body = await readBody(event);

    if (!isGranted(PermissionAreas.Superuser)) {
        throw createError({
            statusCode: 401,
            statusText: 'Unauthorised',
        });
    }

    await db.get(SQL`UPDATE users SET roles = ${body.roles} WHERE id = ${id}`);

    await auditLog(event, 'auth/granted_roles', { userId: id, roles: body.roles });

    return 'OK';
});
