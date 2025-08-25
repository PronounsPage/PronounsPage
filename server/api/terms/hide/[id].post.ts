import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'terminology');

    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Terms)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE terms
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCacheKind('terms', locale);

    await auditLog({ user }, 'terms/hidden', { id });
});
