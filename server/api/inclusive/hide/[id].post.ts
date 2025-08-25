import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'inclusive');

    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Inclusive)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE inclusive
        SET approved = 0
        WHERE id = ${id}
    `);

    await auditLog({ user }, 'inclusive/hidden', { id });

    await invalidateCacheKind('inclusive', locale);
});
