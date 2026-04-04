import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const db = useDatabase(event);
    const id = getRouterParam(event, 'id', { decode: true });
    await db.get(SQL`
        UPDATE reports
        SET isHandled = 1
        WHERE id = ${id}
    `);

    await auditLog(event, 'mod/handled_report', { id });

    return true;
});
