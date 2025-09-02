import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { multiIsGranted } = await useAuthentication(event);
    if (!multiIsGranted([PermissionAreas.Users, PermissionAreas.Community], null)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const body = await readBody(event);

    const db = useDatabase();

    await db.get(SQL`
        UPDATE users
        SET personally = ${body.personally ? 1 : 0}
        WHERE id = ${id}
    `);

    return body.personally;
});
