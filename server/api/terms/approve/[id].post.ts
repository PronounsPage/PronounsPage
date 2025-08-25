import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveTermEntry } from '~~/server/terms.ts';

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

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveTermEntry(db, id, locale);

    await auditLog({ user }, 'terms/approved', { id });
});
