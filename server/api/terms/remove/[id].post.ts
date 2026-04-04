import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Terms);

    const id = getRouterParam(event, 'id', { decode: true });
    const db = useDatabase(event);
    await db.get(SQL`
        UPDATE terms
        SET deleted=1
        WHERE id = ${id}
    `);

    await invalidateCacheKind('terms', locale);

    await auditLog(event, 'terms/removed', { id });
});
