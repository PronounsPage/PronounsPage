import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'sources');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Sources);

    const id = getRouterParam(event, 'id');
    const db = useDatabase(event);

    await db.get(SQL`
        UPDATE sources
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCacheKind('sources', locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'sources/hidden', { id });
});
