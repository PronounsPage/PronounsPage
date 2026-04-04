import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Inclusive);

    const id = getRouterParam(event, 'id', { decode: true });
    const db = useDatabase(event);
    await db.get(SQL`
        UPDATE inclusive
        SET approved = 0
        WHERE id = ${id}
    `);

    await auditLog(event, 'inclusive/hidden', { id });

    await invalidateCacheKind('inclusive', locale);
});
