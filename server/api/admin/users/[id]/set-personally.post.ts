import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, [PermissionAreas.Users, PermissionAreas.Community]);

    const id = getRouterParam(event, 'id');
    const body = await readBody(event);

    const db = useDatabase(event);

    await db.get(SQL`
        UPDATE users
        SET personally = ${body.personally || null}
        WHERE id = ${id}
    `);

    return true;
});
