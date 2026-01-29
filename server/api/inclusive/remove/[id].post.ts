import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'inclusive');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Inclusive);

    const id = getRouterParam(event, 'id');
    const db = useDatabase(event);
    await db.get(SQL`
        UPDATE inclusive
        SET deleted=1
        WHERE id = ${id}
    `);

    await invalidateCacheKind('inclusive', locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'inclusive/removed', { id });
});
