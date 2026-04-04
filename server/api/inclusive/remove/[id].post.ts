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
        SET deleted=1
        WHERE id = ${id}
    `);

    await invalidateCacheKind('inclusive', locale);

    await auditLog(event, 'inclusive/removed', { id });
});
