import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'mutualAid');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Community);

    const id = getRouterParam(event, 'id');
    const db = useDatabase(event);
    await db.get(SQL`
        UPDATE aid_flyer
        SET approved = 1
        WHERE id = ${id}
    `);

    await auditLog(event, 'mutual-aid/approved', { id });
});
