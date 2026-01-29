import { PermissionAreas } from '#shared/helpers.ts';
import { auditLog } from '~~/server/audit.ts';
import { getLocale, loadConfig } from '~~/server/data.ts';
import { approveTermEntry } from '~~/server/terms.ts';

export default defineEventHandler(async (event) => {
    const locale = getLocale(event);
    checkIsConfigEnabled(await loadConfig(locale), 'terminology');

    const { user, isGranted } = await useAuthentication(event);
    checkPermission(isGranted, PermissionAreas.Terms);

    const id = getRouterParam(event, 'id')!;
    const db = useDatabase(event);
    await approveTermEntry(db, id, locale);

    await auditLog({ user, auditDb: event.context.auditDb }, 'terms/approved', { id });
});
