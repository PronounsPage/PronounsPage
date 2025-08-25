import SQL from 'sql-template-strings';

import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabledOr404(await loadConfig(locale), 'names');

    const { user, isGranted } = await useAuthentication(event);
    if (!isGranted(PermissionAreas.Names)) {
        throw createError({
            status: 401,
            statusMessage: 'Unauthorised',
        });
    }

    const id = getRouterParam(event, 'id');
    const db = useDatabase();
    await db.get(SQL`
        UPDATE names
        SET approved = 0
        WHERE id = ${id}
    `);

    await invalidateCache('names', locale);

    await auditLog({ user }, 'names/hidden', { id });
});
