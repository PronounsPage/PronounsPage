import SQL from 'sql-template-strings';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const db = useDatabase(event);
    const id = getRouterParam(event, 'id')!;
    const row = await db.get<{ banSnapshot: string }>(SQL`
        SELECT banSnapshot
        FROM users
        WHERE users.id = ${id}
    `);

    return row ? row.banSnapshot : null;
});
