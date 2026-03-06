import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';

export default defineEventHandler(async (event) => {
    const { isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Users) && !isGranted(PermissionAreas.Community)) {
        throw createError({
            status: 401,
            statusText: 'Unauthorised',
        });
    }

    const db = useDatabase(event);
    const id = getRouterParam(event, 'id')!;
    const row = await db.get<{ banSnapshot: string }>(SQL`
        SELECT banSnapshot
        FROM users
        WHERE users.id = ${id}
    `);

    return row ? row.banSnapshot : null;
});
