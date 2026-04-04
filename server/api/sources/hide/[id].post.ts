import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Sources);

    const id = getRouterParam(event, 'id', { decode: true });
    const db = useDatabase(event);

    await db.get(SQL`
        UPDATE sources
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCacheKind('sources', locale);

    await auditLog(event, 'sources/hidden', { id });
});
