import SQL from 'sql-template-strings';

import { getLocale, loadConfig } from '#server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'nouns');

    const { isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Nouns);

    const id = getRouterParam(event, 'id', { decode: true });
    const db = useDatabase(event);
    await db.get(SQL`
        UPDATE nouns
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCacheKind('nouns', locale);

    await auditLog(event, 'nouns/hidden', { id });
});
