import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveNameEntry } from '~~/server/names.ts';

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

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase();
    await approveNameEntry(db, id, locale);

    await auditLog({ user }, 'names/approved', { id });
});
